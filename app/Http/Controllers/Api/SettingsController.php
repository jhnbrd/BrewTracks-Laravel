<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Discount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

class SettingsController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    /** GET /settings — return all settings as a flat key→value map */
    public function index(Request $request)
    {
        $tid  = $this->tid($request);
        $rows = DB::table('settings')->where('tenant_id', $tid)->pluck('value', 'key');

        // Decode any JSON-encoded values
        $settings = collect($rows)->map(function ($value) {
            $decoded = json_decode($value, true);
            return ($decoded !== null && json_last_error() === JSON_ERROR_NONE) ? $decoded : $value;
        })->toArray();

        return response()->json(['data' => $settings]);
    }

    /** PUT /settings — upsert any number of key→value pairs */
    public function update(Request $request)
    {
        $tid = $this->tid($request);
        foreach ($request->all() as $key => $value) {
            DB::table('settings')->updateOrInsert(
                ['tenant_id' => $tid, 'key' => $key],
                ['value' => is_array($value) ? json_encode($value) : $value, 'updated_at' => now(), 'created_at' => now()]
            );
        }
        return response()->json(['message' => 'Settings updated.']);
    }

    // ─── Discounts ──────────────────────────────────────────────────────────

    public function discounts(Request $request)
    {
        return response()->json(['data' => Discount::where('tenant_id', $this->tid($request))->get()]);
    }

    public function storeDiscount(Request $request)
    {
        $data = $request->validate([
            'name'       => 'required|string|max:100',
            'type'       => 'required|in:percentage,fixed',
            'value'      => 'required|numeric|min:0',
            'code'       => 'nullable|string|max:50',
            'validFrom'  => 'nullable|date',
            'validUntil' => 'nullable|date',
            'isActive'   => 'boolean',
        ]);
        $discount = Discount::create([
            'tenant_id'   => $this->tid($request),
            'name'        => $data['name'],
            'type'        => $data['type'],
            'value'       => $data['value'],
            'code'        => $data['code'] ?? null,
            'valid_from'  => $data['validFrom'] ?? null,
            'valid_until' => $data['validUntil'] ?? null,
            'is_active'   => $data['isActive'] ?? true,
        ]);
        return response()->json(['data' => $discount], 201);
    }

    public function updateDiscount(Request $request, string $id)
    {
        $discount = Discount::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate([
            'name'     => 'sometimes|string',
            'type'     => 'sometimes|in:percentage,fixed',
            'value'    => 'sometimes|numeric|min:0',
            'isActive' => 'boolean',
        ]);
        $discount->update(array_filter([
            'name'      => $data['name'] ?? null,
            'type'      => $data['type'] ?? null,
            'value'     => $data['value'] ?? null,
            'is_active' => $data['isActive'] ?? null,
        ], fn($v) => !is_null($v)));
        return response()->json(['data' => $discount]);
    }

    public function deleteDiscount(Request $request, string $id)
    {
        Discount::where('tenant_id', $this->tid($request))->findOrFail($id)->delete();
        return response()->json(['message' => 'Discount deleted.']);
    }

    // ─── Cafe Page ──────────────────────────────────────────────────────────

    public function cafePage(Request $request)
    {
        $page = DB::table('cafe_pages')->where('tenant_id', $this->tid($request))->first();
        return response()->json(['data' => $page]);
    }

    public function updateCafePage(Request $request)
    {
        $tid  = $this->tid($request);
        $data = $request->validate([
            'title'       => 'nullable|string',
            'description' => 'nullable|string',
            'bannerUrl'   => 'nullable|string',
            'logoUrl'     => 'nullable|string',
            'theme'       => 'nullable|array',
            'isPublished' => 'boolean',
        ]);
        DB::table('cafe_pages')->updateOrInsert(
            ['tenant_id' => $tid],
            [
                'title'        => $data['title'] ?? null,
                'description'  => $data['description'] ?? null,
                'banner_url'   => $data['bannerUrl'] ?? null,
                'logo_url'     => $data['logoUrl'] ?? null,
                'theme'        => isset($data['theme']) ? json_encode($data['theme']) : null,
                'is_published' => $data['isPublished'] ?? false,
                'updated_at'   => now(),
                'created_at'   => now(),
            ]
        );
        return response()->json(['message' => 'Cafe page updated.']);
    }

    // ─── Database ───────────────────────────────────────────────────────────

    public function database(Request $request)
    {
        return response()->json(['data' => ['driver' => config('database.default'), 'version' => 'Laravel 11 + SQLite']]);
    }

    /** GET /settings/database-stats */
    public function databaseStats(Request $request)
    {
        $tid     = $this->tid($request);
        $stats   = [];
        $tables  = ['orders', 'products', 'ingredients', 'employees', 'loyalty_programs', 'payroll_runs', 'audit_logs'];

        foreach ($tables as $table) {
            try {
                $count         = DB::table($table)->where('tenant_id', $tid)->count();
                $stats[$table] = $count;
            } catch (\Exception $e) {
                $stats[$table] = 0;
            }
        }

        return response()->json([
            'data' => [
                'tables'      => $stats,
                'totalRows'   => array_sum($stats),
                'driver'      => config('database.default'),
                'lastChecked' => now()->toISOString(),
            ],
        ]);
    }

    // ─── Email ──────────────────────────────────────────────────────────────

    /** POST /settings/test-email */
    public function testEmail(Request $request)
    {
        $user = $request->user();
        try {
            Mail::raw(
                "This is a test email from BrewTracks. If you received this, your mail configuration is working.",
                function ($message) use ($user) {
                    $message->to($user->email)->subject('BrewTracks — Test Email');
                }
            );
            return response()->json(['message' => 'Test email sent.']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to send email: ' . $e->getMessage()], 500);
        }
    }

    // ─── Backup / Restore / Export ──────────────────────────────────────────

    /** POST /settings/backup */
    public function backup(Request $request)
    {
        $tid       = $this->tid($request);
        $timestamp = now()->format('Y-m-d_H-i-s');
        $filename  = "backups/{$tid}_{$timestamp}.json";

        // Export all tenant data as JSON backup
        $payload = $this->exportTenantData($tid);
        Storage::put($filename, json_encode($payload, JSON_PRETTY_PRINT));

        // Record last backup timestamp in settings
        DB::table('settings')->updateOrInsert(
            ['tenant_id' => $tid, 'key' => 'lastBackupAt'],
            ['value' => now()->toISOString(), 'updated_at' => now(), 'created_at' => now()]
        );

        return response()->json(['message' => "Backup created: {$filename}", 'filename' => $filename]);
    }

    /** GET /settings/health */
    public function health(Request $request)
    {
        $checks = [
            'database'  => $this->checkDatabase(),
            'storage'   => $this->checkStorage(),
            'queue'     => ['status' => 'ok', 'note' => 'sync driver'],
        ];

        $allOk  = collect($checks)->every(fn($c) => ($c['status'] ?? '') === 'ok');

        return response()->json([
            'data' => [
                'status'    => $allOk ? 'healthy' : 'degraded',
                'checks'    => $checks,
                'checkedAt' => now()->toISOString(),
            ],
        ]);
    }

    /** POST /settings/export */
    public function export(Request $request)
    {
        $tid     = $this->tid($request);
        $payload = $this->exportTenantData($tid);
        return response()->json(['data' => $payload]);
    }

    /** POST /settings/restore */
    public function restore(Request $request)
    {
        $request->validate(['file' => 'required|file|mimes:json,txt']);
        $file = $request->file('file');

        try {
            $json = json_decode(file_get_contents($file->getPathname()), true);
            if (!$json) {
                return response()->json(['message' => 'Invalid backup file.'], 422);
            }

            $tid = $this->tid($request);

            // Only restore settings from JSON backup for now (safe, non-destructive)
            if (!empty($json['settings'])) {
                foreach ($json['settings'] as $key => $value) {
                    DB::table('settings')->updateOrInsert(
                        ['tenant_id' => $tid, 'key' => $key],
                        ['value' => is_array($value) ? json_encode($value) : $value, 'updated_at' => now(), 'created_at' => now()]
                    );
                }
            }

            return response()->json(['message' => 'Settings restored from backup.']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Restore failed: ' . $e->getMessage()], 500);
        }
    }

    // ─── Helpers ────────────────────────────────────────────────────────────

    private function exportTenantData(string $tid): array
    {
        return [
            'exportedAt' => now()->toISOString(),
            'tenantId'   => $tid,
            'settings'   => DB::table('settings')->where('tenant_id', $tid)->pluck('value', 'key'),
            'products'   => \App\Models\Product::where('tenant_id', $tid)->get(['id', 'name', 'price'])->toArray(),
            'employees'  => \App\Models\Employee::where('tenant_id', $tid)->get(['id', 'first_name', 'last_name', 'position'])->toArray(),
        ];
    }

    private function checkDatabase(): array
    {
        try {
            DB::select('SELECT 1');
            return ['status' => 'ok', 'driver' => config('database.default')];
        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    private function checkStorage(): array
    {
        try {
            Storage::put('health_check.tmp', 'ok');
            Storage::delete('health_check.tmp');
            return ['status' => 'ok'];
        } catch (\Exception $e) {
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }
}
