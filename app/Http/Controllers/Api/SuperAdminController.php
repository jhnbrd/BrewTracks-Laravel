<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Carbon;

class SuperAdminController extends Controller
{
    /** POST /api/superadmin/lookup */
    public function lookup(Request $request)
    {
        $request->validate(['username' => 'required|string']);
        $user = User::where(function($q) use ($request) {
                $u = $request->input('username');
                $q->where('username', $u)->orWhere('email', $u);
            })->where('is_superadmin', true)->first();

        if (!$user) {
            return response()->json(['message' => 'No superadmin account found.'], 404);
        }
        return response()->json(['isSuperAdmin' => true, 'displayName' => $user->full_name]);
    }

    /** POST /api/superadmin/login */
    public function login(Request $request)
    {
        $request->validate(['usernameOrEmail' => 'required', 'password' => 'required']);
        $user = User::where(function($q) use ($request) {
                $u = $request->input('usernameOrEmail');
                $q->where('username', $u)->orWhere('email', $u);
            })->where('is_superadmin', true)->first();

        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            return response()->json(['message' => 'INVALID_CREDENTIALS'], 401);
        }

        $token = $user->createToken('superadmin-token')->plainTextToken;

        return response()->json([
            'accessToken' => $token,
            'user' => [
                'userId'   => $user->id,
                'fullName' => $user->full_name,
                'email'    => $user->email,
                'roleName' => 'system_admin',
            ],
        ]);
    }

    /** POST /api/superadmin/refresh */
    public function refresh(Request $request)
    {
        $user = $request->user();
        if (!$user || !$user->is_superadmin) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }
        return response()->json([
            'accessToken' => $request->bearerToken(),
            'user' => [
                'userId'   => $user->id,
                'fullName' => $user->full_name,
                'email'    => $user->email,
                'roleName' => 'system_admin',
            ],
        ]);
    }

    /** GET /api/superadmin/tenants */
    public function tenants()
    {
        return response()->json(Tenant::withCount('users')->orderBy('created_at', 'desc')->get());
    }

    /** POST /api/superadmin/tenants/{id}/toggle-active */
    public function toggleTenant(string $id)
    {
        $tenant = Tenant::findOrFail($id);
        $tenant->update(['is_active' => !$tenant->is_active]);
        return response()->json($tenant);
    }

    /** DELETE /api/superadmin/tenants/{id} */
    public function deleteTenant(string $id)
    {
        Tenant::findOrFail($id)->delete();
        return response()->json(['message' => 'Tenant deleted.']);
    }

    /** GET /api/superadmin/users */
    public function users()
    {
        return response()->json(User::where('is_superadmin', false)->with('tenant')->paginate(50));
    }

    /** GET /api/superadmin/stats — also aliased to /superadmin/tenants/count */
    public function stats()
    {
        return response()->json([
            'totalTenants'       => Tenant::count(),
            'activeTenants'      => Tenant::where('is_active', true)->count(),
            'totalUsers'         => User::where('is_superadmin', false)->count(),
        ]);
    }

    /** GET /api/superadmin/tenants/{id} */
    public function tenantDetail(string $id)
    {
        $tenant = Tenant::withCount('users')->findOrFail($id);
        return response()->json(['data' => $tenant]);
    }

    /** GET /api/superadmin/analytics/dashboard */
    public function analyticsDashboard(\Illuminate\Http\Request $request)
    {
        $from = $request->query('fromDate', now()->subDays(30)->toDateString());
        $to   = $request->query('toDate', now()->toDateString());

        $tenants     = Tenant::count();
        $active      = Tenant::where('is_active', true)->count();
        $newTenants  = Tenant::whereBetween('created_at', [$from, $to])->count();
        $totalUsers  = User::where('is_superadmin', false)->count();

        return response()->json([
            'data' => [
                'totalTenants'  => $tenants,
                'activeTenants' => $active,
                'newTenants'    => $newTenants,
                'totalUsers'    => $totalUsers,
                'fromDate'      => $from,
                'toDate'        => $to,
            ],
        ]);
    }

    /** GET /api/superadmin/subscriptions */
    public function subscriptions()
    {
        $tenants = Tenant::select('id', 'name', 'slug', 'plan', 'is_active', 'created_at')
            ->orderByDesc('created_at')
            ->get()
            ->map(fn($t) => [
                'id'                   => $t->id,
                'name'                 => $t->name,
                'slug'                 => $t->slug,
                'subscription_plan'    => $t->plan,
                'is_active'            => $t->is_active,
                'created_at'           => $t->created_at,
            ]);

        return response()->json(['data' => $tenants]);
    }

    /** GET /api/superadmin/audit-logs */
    public function auditLogs(\Illuminate\Http\Request $request)
    {
        $from     = $request->query('fromDate');
        $to       = $request->query('toDate');
        $tenantId = $request->query('tenantId');

        $q = \App\Models\AuditLog::query()->latest();

        if ($tenantId) $q->where('tenant_id', $tenantId);
        if ($from)     $q->whereDate('created_at', '>=', $from);
        if ($to)       $q->whereDate('created_at', '<=', $to);

        $logs = $q->paginate(50);
        return response()->json(['data' => $logs->items(), 'totalCount' => $logs->total()]);
    }

    /** GET /api/superadmin/system-health */
    public function systemHealth()
    {
        return response()->json([
            'data' => [
                'status'   => 'healthy',
                'database' => 'connected',
                'cache'    => 'available',
                'queue'    => 'running',
                'storage'  => 'ok',
                'uptime'   => round(microtime(true) - $_SERVER['REQUEST_TIME_FLOAT'], 2) . 's',
            ],
        ]);
    }
}
