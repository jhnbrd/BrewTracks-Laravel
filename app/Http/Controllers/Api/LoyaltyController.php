<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LoyaltyProgram;
use Illuminate\Http\Request;

class LoyaltyController extends Controller
{
    private function tid(Request $r): string
    {
        return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? '';
    }

    /** Compute tier from points balance */
    private static function resolveTier(int $points): string
    {
        return match (true) {
            $points >= 2000 => 'Platinum',
            $points >= 1000 => 'Gold',
            $points >= 500  => 'Silver',
            default         => 'Bronze',
        };
    }

    /** Format a single record to the shape the frontend expects */
    private static function format(LoyaltyProgram $c): array
    {
        return [
            'id'          => $c->id,
            'name'        => $c->customer_name,
            'email'       => $c->customer_email ?? '',
            'phone'       => $c->customer_phone ?? '',
            'points'      => (int) $c->points,
            'tier'        => self::resolveTier((int) $c->points),
            'visits'      => (int) ($c->total_visits ?? 0),
            'totalSpend'  => round((float) ($c->total_spent ?? 0), 2),
            'lastVisit'   => $c->last_visit_at ? substr($c->last_visit_at, 0, 10) : null,
            'createdAt'   => $c->created_at,
        ];
    }

    public function index(Request $request)
    {
        $tid      = $this->tid($request);
        $search   = $request->query('search', '');
        $page     = (int) $request->query('page', 1);
        $pageSize = (int) $request->query('pageSize', 50);

        $q = LoyaltyProgram::where('tenant_id', $tid)->orderByDesc('points');

        if ($search) {
            $q->where(function ($sub) use ($search) {
                $sub->where('customer_name', 'like', "%{$search}%")
                    ->orWhere('customer_email', 'like', "%{$search}%")
                    ->orWhere('customer_phone', 'like', "%{$search}%");
            });
        }

        $paginator = $q->paginate($pageSize, ['*'], 'page', $page);

        return response()->json([
            'data' => [
                'items'      => $paginator->map(fn($c) => self::format($c)),
                'totalCount' => $paginator->total(),
            ],
        ]);
    }

    /** Enroll a new loyalty customer */
    public function store(Request $request)
    {
        $data = $request->validate([
            'name'   => 'required|string|max:120',
            'email'  => 'nullable|email|max:160',
            'phone'  => 'nullable|string|max:30',
            'points' => 'nullable|integer|min:0',
        ]);

        $loyalty = LoyaltyProgram::create([
            'tenant_id'      => $this->tid($request),
            'customer_name'  => $data['name'],
            'customer_email' => $data['email'] ?? null,
            'customer_phone' => $data['phone'] ?? null,
            'points'         => $data['points'] ?? 0,
        ]);

        return response()->json(['data' => self::format($loyalty)], 201);
    }

    /**
     * Update a loyalty record.
     * Supports two payloads:
     *   - { points, note }   → ADDS points to current balance  (from useAddLoyaltyPoints)
     *   - { totalSpent }     → sets total_spent field
     */
    public function update(Request $request, string $id)
    {
        $loyalty = LoyaltyProgram::where('tenant_id', $this->tid($request))->findOrFail($id);

        $data = $request->validate([
            'points'     => 'sometimes|integer',
            'note'       => 'nullable|string|max:255',
            'totalSpent' => 'sometimes|numeric',
        ]);

        if (isset($data['points'])) {
            // Increment — never decrement via this route
            $loyalty->increment('points', abs($data['points']));
            $loyalty->refresh();
        }

        if (isset($data['totalSpent'])) {
            $loyalty->update(['total_spent' => $data['totalSpent']]);
        }

        return response()->json(['data' => self::format($loyalty)]);
    }
}
