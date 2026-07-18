<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\Request;

class AuditController extends Controller
{
    private function tid(Request $r): string
    {
        return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? '';
    }

    /** Generic paginated log query with optional module/date filters */
    private function paginatedLogs(Request $request, array $moduleFilter = [], array $actionFilter = [])
    {
        $tid      = $this->tid($request);
        $page     = (int) $request->query('page', 1);
        $pageSize = (int) $request->query('pageSize', 50);

        $q = AuditLog::where('tenant_id', $tid);

        if (!empty($moduleFilter)) {
            $q->whereIn('module', $moduleFilter);
        }
        if (!empty($actionFilter)) {
            $q->whereIn('action', $actionFilter);
        }
        // Allow caller to override module filter via query param
        if ($request->filled('module') && empty($moduleFilter)) {
            $q->where('module', $request->query('module'));
        }
        if ($request->filled('from')) {
            $q->where('created_at', '>=', $request->query('from'));
        }
        if ($request->filled('to')) {
            $q->where('created_at', '<=', $request->query('to'));
        }

        $result = $q->latest()->paginate($pageSize, ['*'], 'page', $page);

        return response()->json([
            'data' => [
                'items'      => $result->items(),
                'totalCount' => $result->total(),
            ],
        ]);
    }

    /** All logs, supports ?module= filter */
    public function logs(Request $request)
    {
        return $this->paginatedLogs($request);
    }

    /** Security: login, logout, failed_login */
    public function securityLogs(Request $request)
    {
        return $this->paginatedLogs($request, [], ['login', 'logout', 'failed_login', 'password_changed', 'password_reset']);
    }

    /** Transaction / order events */
    public function transactions(Request $request)
    {
        return $this->paginatedLogs($request, ['orders', 'pos']);
    }

    /** Inventory events */
    public function inventoryLogs(Request $request)
    {
        return $this->paginatedLogs($request, ['inventory', 'batches']);
    }

    /** Payroll events */
    public function payrollLogs(Request $request)
    {
        return $this->paginatedLogs($request, ['payroll']);
    }

    /** Procurement events */
    public function procurementLogs(Request $request)
    {
        return $this->paginatedLogs($request, ['procurement', 'purchase_orders']);
    }

    /** Financial / ledger events */
    public function financialLogs(Request $request)
    {
        return $this->paginatedLogs($request, ['ledger', 'finance']);
    }

    /** System-level events (settings, users, branches) */
    public function systemLogs(Request $request)
    {
        return $this->paginatedLogs($request, ['settings', 'users', 'branches', 'system']);
    }
}
