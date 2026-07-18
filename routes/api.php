<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SuperAdminController;
use App\Http\Controllers\Api\OnboardingController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProductsController;
use App\Http\Controllers\Api\InventoryController;
use App\Http\Controllers\Api\OrdersController;
use App\Http\Controllers\Api\PayrollController;
use App\Http\Controllers\Api\EmployeesController;
use App\Http\Controllers\Api\ProcurementController;
use App\Http\Controllers\Api\LedgerController;
use App\Http\Controllers\Api\ShiftsController;
use App\Http\Controllers\Api\UsersController;
use App\Http\Controllers\Api\BranchesController;
use App\Http\Controllers\Api\AuditController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\ReportsController;
use App\Http\Controllers\Api\ApprovalsController;
use App\Http\Controllers\Api\LoyaltyController;
use App\Http\Controllers\Api\PublicController;

// ─── Public routes (no auth required) ──────────────────────────────────────
Route::post('/auth/lookup', [AuthController::class, 'lookup']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);

Route::post('/superadmin/lookup', [SuperAdminController::class, 'lookup']);
Route::post('/superadmin/login', [SuperAdminController::class, 'login']);

Route::post('/onboarding/register', [OnboardingController::class, 'register']);

Route::get('/public/store/{tenantSlug}', [PublicController::class, 'store']);

// ─── Authenticated tenant routes ─────────────────────────────────────────────
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);
    Route::post('/auth/change-password', [AuthController::class, 'changePassword']);

    // SuperAdmin
    Route::post('/superadmin/refresh', [SuperAdminController::class, 'refresh']);
    Route::get('/superadmin/stats', [SuperAdminController::class, 'stats']);
    Route::get('/superadmin/tenants', [SuperAdminController::class, 'tenants']);
    Route::post('/superadmin/tenants/{id}/toggle-active', [SuperAdminController::class, 'toggleTenant']);
    Route::delete('/superadmin/tenants/{id}', [SuperAdminController::class, 'deleteTenant']);
    Route::get('/superadmin/users', [SuperAdminController::class, 'users']);

    // Dashboard
    Route::get('/dashboard/summary', [DashboardController::class, 'summary']);
    Route::get('/dashboard/revenue', [DashboardController::class, 'revenue']);
    Route::get('/dashboard/top-products', [DashboardController::class, 'topProducts']);
    Route::get('/dashboard/alerts', [DashboardController::class, 'alerts']);
    Route::get('/dashboard/shift', [DashboardController::class, 'shift']);
    Route::get('/dashboard/inventory-alerts', [DashboardController::class, 'inventoryAlerts']);
    Route::get('/dashboard/manager', [DashboardController::class, 'manager']);

    // Products
    Route::get('/products', [ProductsController::class, 'index']);
    Route::post('/products', [ProductsController::class, 'store']);
    Route::put('/products/{id}', [ProductsController::class, 'update']);
    Route::delete('/products/{id}', [ProductsController::class, 'destroy']);
    Route::get('/products/categories', [ProductsController::class, 'categories']);
    Route::post('/products/categories', [ProductsController::class, 'storeCategory']);
    Route::put('/products/categories/{id}', [ProductsController::class, 'updateCategory']);
    Route::delete('/products/categories/{id}', [ProductsController::class, 'destroyCategory']);

    // Inventory
    Route::get('/inventory/ingredients', [InventoryController::class, 'ingredients']);
    Route::post('/inventory/ingredients', [InventoryController::class, 'storeIngredient']);
    Route::put('/inventory/ingredients/{id}', [InventoryController::class, 'updateIngredient']);
    Route::post('/inventory/ingredients/adjust', [InventoryController::class, 'adjustStock']);
    Route::get('/inventory/batches', [InventoryController::class, 'batches']);
    Route::post('/inventory/batches', [InventoryController::class, 'storeBatch']);
    Route::get('/inventory/indirect-costs', [InventoryController::class, 'indirectCosts']);
    Route::post('/inventory/indirect-costs', [InventoryController::class, 'storeIndirectCost']);
    Route::put('/inventory/indirect-costs/{id}', [InventoryController::class, 'updateIndirectCost']);

    // Orders
    Route::get('/orders', [OrdersController::class, 'index']);
    Route::post('/orders', [OrdersController::class, 'store']);
    Route::post('/orders/{id}/void', [OrdersController::class, 'void']);
    Route::post('/orders/{id}/approve-void', [OrdersController::class, 'approveVoid']);
    Route::post('/orders/{id}/reject-void', [OrdersController::class, 'rejectVoid']);

    // Payroll
    Route::get('/payroll', [PayrollController::class, 'index']);
    Route::post('/payroll', [PayrollController::class, 'store']);
    Route::post('/payroll/{id}/compute', [PayrollController::class, 'compute']);
    Route::post('/payroll/{id}/approve', [PayrollController::class, 'approve']);
    Route::post('/payroll/{id}/release', [PayrollController::class, 'release']);

    // Employees
    Route::get('/employees', [EmployeesController::class, 'index']);
    Route::post('/employees', [EmployeesController::class, 'store']);
    Route::put('/employees/{id}', [EmployeesController::class, 'update']);
    Route::delete('/employees/{id}', [EmployeesController::class, 'destroy']);
    Route::get('/employees/{id}/payroll-settings', [EmployeesController::class, 'payrollSettings']);
    Route::put('/employees/{id}/payroll-settings', [EmployeesController::class, 'updatePayrollSettings']);

    // Procurement
    Route::get('/procurement/purchase-orders', [ProcurementController::class, 'orders']);
    Route::post('/procurement/purchase-orders', [ProcurementController::class, 'createOrder']);
    Route::post('/procurement/purchase-orders/{id}/receive', [ProcurementController::class, 'receivePO']);
    Route::post('/procurement/purchase-orders/{id}/cancel', [ProcurementController::class, 'cancelPO']);
    Route::get('/procurement/suppliers', [ProcurementController::class, 'suppliers']);
    Route::post('/procurement/suppliers', [ProcurementController::class, 'createSupplier']);
    Route::put('/procurement/suppliers/{id}', [ProcurementController::class, 'updateSupplier']);

    // Ledger
    Route::get('/ledger', [LedgerController::class, 'index']);
    Route::post('/ledger', [LedgerController::class, 'store']);
    Route::post('/ledger/{id}/verify', [LedgerController::class, 'verify']);
    Route::post('/ledger/{id}/void', [LedgerController::class, 'void']);

    // Shifts
    Route::get('/shifts', [ShiftsController::class, 'index']);
    Route::post('/shifts/clock-in', [ShiftsController::class, 'clockIn']);
    Route::post('/shifts/clock-out', [ShiftsController::class, 'clockOut']);
    Route::post('/shifts/clock-in-by-pin', [ShiftsController::class, 'clockInByPin']);
    Route::post('/shifts/clock-out-by-pin', [ShiftsController::class, 'clockOutByPin']);
    Route::get('/shifts/roster', [ShiftsController::class, 'roster']);
    Route::post('/shifts/roster', [ShiftsController::class, 'addSchedule']);
    Route::delete('/shifts/roster/{id}', [ShiftsController::class, 'deleteSchedule']);

    // Users
    Route::get('/users', [UsersController::class, 'index']);
    Route::post('/users', [UsersController::class, 'store']);
    Route::put('/users/{id}', [UsersController::class, 'update']);
    Route::get('/users/roles', [UsersController::class, 'roles']);
    Route::get('/users/profile', [UsersController::class, 'myProfile']);
    Route::put('/users/profile', [UsersController::class, 'updateMyProfile']);
    Route::post('/users/{id}/unlock', [UsersController::class, 'unlock']);

    // Branches
    Route::get('/branches', [BranchesController::class, 'index']);
    Route::post('/branches', [BranchesController::class, 'store']);
    Route::put('/branches/{id}', [BranchesController::class, 'update']);
    Route::delete('/branches/{id}', [BranchesController::class, 'destroy']);

    // Audit — /audit/logs?module=X covers all category sub-pages
    Route::get('/audit/logs', [AuditController::class, 'logs']);
    Route::get('/audit/security-logs', [AuditController::class, 'securityLogs']);
    // Category-specific aliases (frontend hooks call these separately)
    Route::get('/audit/security', [AuditController::class, 'securityLogs']);
    Route::get('/audit/transactions', [AuditController::class, 'transactions']);
    Route::get('/audit/inventory', [AuditController::class, 'inventoryLogs']);
    Route::get('/audit/payroll', [AuditController::class, 'payrollLogs']);
    Route::get('/audit/procurement', [AuditController::class, 'procurementLogs']);
    Route::get('/audit/financial', [AuditController::class, 'financialLogs']);
    Route::get('/audit/system', [AuditController::class, 'systemLogs']);

    // Billing
    Route::get('/billing', [BillingController::class, 'index']);
    Route::put('/billing', [BillingController::class, 'update']);

    // Settings — full route set matching frontend hooks
    Route::get('/settings', [SettingsController::class, 'index']);
    Route::put('/settings', [SettingsController::class, 'update']);
    Route::get('/settings/discounts', [SettingsController::class, 'discounts']);
    Route::post('/settings/discounts', [SettingsController::class, 'storeDiscount']);
    Route::put('/settings/discounts/{id}', [SettingsController::class, 'updateDiscount']);
    Route::delete('/settings/discounts/{id}', [SettingsController::class, 'deleteDiscount']);
    Route::get('/settings/cafe-page', [SettingsController::class, 'cafePage']);
    Route::put('/settings/cafe-page', [SettingsController::class, 'updateCafePage']);
    Route::get('/settings/database', [SettingsController::class, 'database']);
    Route::get('/settings/database-stats', [SettingsController::class, 'databaseStats']);
    Route::post('/settings/test-email', [SettingsController::class, 'testEmail']);
    Route::post('/settings/backup', [SettingsController::class, 'backup']);
    Route::get('/settings/health', [SettingsController::class, 'health']);
    Route::post('/settings/export', [SettingsController::class, 'export']);
    Route::post('/settings/restore', [SettingsController::class, 'restore']);

    // Reports — /analytics/ prefix routes (canonical) + short aliases matching frontend hooks
    Route::get('/reports', [ReportsController::class, 'index']);
    Route::get('/reports/analytics/best-sellers', [ReportsController::class, 'bestSellers']);
    Route::get('/reports/analytics/slow-movers', [ReportsController::class, 'slowMovers']);
    Route::get('/reports/analytics/profitability', [ReportsController::class, 'profitability']);
    Route::get('/reports/analytics/traffic', [ReportsController::class, 'traffic']);
    Route::get('/reports/analytics/turnover', [ReportsController::class, 'inventoryTurnover']);
    Route::get('/reports/analytics/overhead', [ReportsController::class, 'overheadAnalysis']);
    Route::get('/reports/analytics/association', [ReportsController::class, 'associationAnalysis']);
    
    // Short aliases — these match what useApi.js hooks actually call
    Route::get('/reports/best-sellers', [ReportsController::class, 'bestSellers']);
    Route::get('/reports/slow-movers', [ReportsController::class, 'slowMovers']);
    Route::get('/reports/sales', [ReportsController::class, 'salesReport']);
    Route::get('/reports/cogs', [ReportsController::class, 'cogsReport']);
    Route::get('/reports/traffic-pattern', [ReportsController::class, 'traffic']);
    Route::get('/reports/inventory-turnover', [ReportsController::class, 'inventoryTurnover']);
    Route::get('/reports/overhead-analysis', [ReportsController::class, 'overheadAnalysis']);
    Route::get('/reports/profitability-matrix', [ReportsController::class, 'profitability']);
    Route::get('/reports/association-analysis', [ReportsController::class, 'associationAnalysis']);
    Route::get('/reports/payment-breakdown', [ReportsController::class, 'paymentBreakdown']);
    Route::get('/reports/branch-performance', [ReportsController::class, 'branchPerformance']);

    // Approvals
    Route::get('/approvals', [ApprovalsController::class, 'voidRequests']);

    // Loyalty
    Route::get('/loyalty', [LoyaltyController::class, 'index']);
    Route::post('/loyalty', [LoyaltyController::class, 'store']);
    Route::put('/loyalty/{id}', [LoyaltyController::class, 'update']);
    // Loyalty customers sub-resource (used by useLoyaltyCustomers, useCreateLoyaltyCustomer hooks)
    Route::get('/loyalty/customers', [LoyaltyController::class, 'index']);
    Route::post('/loyalty/customers', [LoyaltyController::class, 'store']);

    // Archive (proxy to soft-deleted records)
    Route::get('/archive', function () {
        return response()->json(['data' => ['products' => \App\Models\Product::onlyTrashed()->where('tenant_id', request()->header('X-Tenant-ID'))->get(), 'employees' => \App\Models\Employee::onlyTrashed()->where('tenant_id', request()->header('X-Tenant-ID'))->get()]]);
    });
    Route::post('/archive/{type}/{id}/restore', function (string $type, string $id) {
        $model = match($type) { 'product' => \App\Models\Product::class, 'employee' => \App\Models\Employee::class, default => null };
        if ($model) $model::withTrashed()->findOrFail($id)->restore();
        return response()->json(['message' => 'Restored.']);
    });
    Route::post('/archive/{type}/{id}/purge', function (string $type, string $id) {
        $model = match($type) { 'product' => \App\Models\Product::class, 'employee' => \App\Models\Employee::class, default => null };
        if ($model) $model::withTrashed()->findOrFail($id)->forceDelete();
        return response()->json(['message' => 'Permanently deleted.']);
    });

    // Billing config (used by useBillingConfig hook)
    Route::get('/billing/config', [BillingController::class, 'index']);

    // SuperAdmin extended routes (used by SuperAdminPage hooks)
    Route::get('/superadmin/tenants/count', [SuperAdminController::class, 'stats']);
    Route::get('/superadmin/tenants/{id}', [SuperAdminController::class, 'tenantDetail']);
    Route::get('/superadmin/analytics/dashboard', [SuperAdminController::class, 'analyticsDashboard']);
    Route::get('/superadmin/subscriptions', [SuperAdminController::class, 'subscriptions']);
    Route::get('/superadmin/audit-logs', [SuperAdminController::class, 'auditLogs']);
    Route::get('/superadmin/system-health', [SuperAdminController::class, 'systemHealth']);
});
