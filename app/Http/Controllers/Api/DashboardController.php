<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use App\Models\Ingredient;
use App\Models\IngredientBatch;
use App\Models\Shift;
use App\Models\PayrollRun;
use App\Models\PurchaseOrder;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    private function tenantId(Request $r): string
    {
        return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? '';
    }

    /**
     * Owner/Manager summary — field names match frontend expectations.
     * grossRevenue, netProfit, totalOrders, averageTransactionValue,
     * totalLaborCost, pendingPayrollRuns, lowStockCount
     */
    public function summary(Request $request)
    {
        $tid    = $this->tenantId($request);
        $period = $request->query('period', 'week');

        $start = match ($period) {
            'day'   => Carbon::today(),
            'month' => Carbon::now()->startOfMonth(),
            'year'  => Carbon::now()->startOfYear(),
            default => Carbon::now()->startOfWeek(),
        };

        $orders       = Order::where('tenant_id', $tid)->where('status', 'completed')->where('created_at', '>=', $start);
        $grossRevenue = (clone $orders)->sum('total');
        $totalOrders  = (clone $orders)->count();
        $avgTxValue   = $totalOrders > 0 ? $grossRevenue / $totalOrders : 0;

        // Approximate COGS from order_items cost fields (sum of cost_price * qty)
        $cogs = \DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.tenant_id', $tid)
            ->where('orders.status', 'completed')
            ->where('orders.created_at', '>=', $start)
            ->sum(\DB::raw('COALESCE(order_items.cost_price, 0) * order_items.quantity'));

        // Labor cost from released payroll runs in the period
        $totalLaborCost = PayrollRun::where('tenant_id', $tid)
            ->where('status', 'released')
            ->where('period_start', '>=', $start)
            ->sum('total_gross');

        $pendingPayrollRuns = PayrollRun::where('tenant_id', $tid)
            ->whereIn('status', ['draft', 'computed'])
            ->count();

        $lowStockCount = Ingredient::where('tenant_id', $tid)
            ->whereColumn('quantity', '<=', 'reorder_level')
            ->count();

        $netProfit = round((float) $grossRevenue - (float) $cogs - (float) $totalLaborCost, 2);

        return response()->json([
            'data' => [
                'grossRevenue'           => round((float) $grossRevenue, 2),
                'netProfit'              => $netProfit,
                'totalOrders'            => $totalOrders,
                'averageTransactionValue' => round($avgTxValue, 2),
                'totalLaborCost'         => round((float) $totalLaborCost, 2),
                'pendingPayrollRuns'     => $pendingPayrollRuns,
                'lowStockCount'          => $lowStockCount,
            ],
        ]);
    }

    public function revenue(Request $request)
    {
        $tid    = $this->tenantId($request);
        $period = $request->query('period', 'week');
        $days   = match ($period) { 'day' => 1, 'month' => 30, 'year' => 365, default => 7 };

        $data = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $rev  = Order::where('tenant_id', $tid)
                ->where('status', 'completed')
                ->whereDate('created_at', $date)
                ->sum('total');

            // COGS per day
            $cogs = \DB::table('order_items')
                ->join('orders', 'orders.id', '=', 'order_items.order_id')
                ->where('orders.tenant_id', $tid)
                ->where('orders.status', 'completed')
                ->whereDate('orders.created_at', $date)
                ->sum(\DB::raw('COALESCE(order_items.cost_price, 0) * order_items.quantity'));

            $data[] = [
                'date'    => $date->toDateString(),
                'revenue' => round((float) $rev, 2),
                'cogs'    => round((float) $cogs, 2),
            ];
        }

        return response()->json($data);
    }

    public function topProducts(Request $request)
    {
        $tid   = $this->tenantId($request);
        $period = $request->query('period', 'week');
        $start = match ($period) {
            'day'   => Carbon::today(),
            'month' => Carbon::now()->startOfMonth(),
            default => Carbon::now()->startOfWeek(),
        };

        $products = \DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('orders.tenant_id', $tid)
            ->where('orders.status', 'completed')
            ->where('orders.created_at', '>=', $start)
            ->select(
                'order_items.product_name as productName',
                \DB::raw('SUM(order_items.quantity) as quantitySold'),
                \DB::raw('SUM(order_items.total) as totalRevenue')
            )
            ->groupBy('order_items.product_name')
            ->orderByDesc('totalRevenue')
            ->limit(10)
            ->get();

        return response()->json($products);
    }

    public function alerts(Request $request)
    {
        $tid    = $this->tenantId($request);
        $alerts = [];

        $lowStock = Ingredient::where('tenant_id', $tid)->whereColumn('quantity', '<=', 'reorder_level')->count();
        if ($lowStock > 0) {
            $alerts[] = ['type' => 'warning', 'message' => "{$lowStock} ingredient(s) are below reorder level.", 'module' => 'inventory'];
        }

        $pendingVoids = Order::where('tenant_id', $tid)->where('status', 'void_pending')->count();
        if ($pendingVoids > 0) {
            $alerts[] = ['type' => 'info', 'message' => "{$pendingVoids} void request(s) need approval.", 'module' => 'approvals'];
        }

        return response()->json($alerts);
    }

    public function shift(Request $request)
    {
        $user = $request->user();
        $emp  = $user?->employee;
        if (!$emp) return response()->json(null);

        $shift = Shift::where('employee_id', $emp->id)->where('status', 'active')->latest()->first();
        return response()->json($shift ? [
            'clockedIn'   => true,
            'clockInTime' => $shift->clock_in_at,
            'shiftId'     => $shift->id,
            'shiftSales'  => Order::where('tenant_id', $this->tenantId($request))
                ->where('status', 'completed')
                ->where('created_at', '>=', $shift->clock_in_at)
                ->sum('total'),
        ] : ['clockedIn' => false]);
    }

    public function inventoryAlerts(Request $request)
    {
        $tid   = $this->tenantId($request);
        $items = Ingredient::where('tenant_id', $tid)
            ->whereColumn('quantity', '<=', 'reorder_level')
            ->get(['id', 'name', 'quantity', 'reorder_level', 'unit']);

        return response()->json($items);
    }

    /**
     * Manager-specific dashboard endpoint.
     * Returns: todaySales, voidsToday, openShifts, lowStockItems,
     *          pendingPurchaseOrders, hourlySales[], alerts[]
     */
    public function manager(Request $request)
    {
        $tid   = $this->tenantId($request);
        $today = Carbon::today();

        // KPIs
        $todaySales = Order::where('tenant_id', $tid)
            ->where('status', 'completed')
            ->whereDate('created_at', $today)
            ->sum('total');

        $voidsToday = Order::where('tenant_id', $tid)
            ->whereIn('status', ['voided', 'void_pending'])
            ->whereDate('created_at', $today)
            ->count();

        $openShifts = Shift::where('tenant_id', $tid)
            ->where('status', 'active')
            ->count();

        $lowStockItems = Ingredient::where('tenant_id', $tid)
            ->whereColumn('quantity', '<=', 'reorder_level')
            ->count();

        $pendingPurchaseOrders = PurchaseOrder::where('tenant_id', $tid)
            ->where('status', 'pending')
            ->count();

        // Hourly sales for today (hours 6–22)
        $hourlySales = [];
        for ($h = 6; $h <= 22; $h++) {
            $start = Carbon::today()->setHour($h)->setMinute(0)->setSecond(0);
            $end   = (clone $start)->addHour();
            $sales = Order::where('tenant_id', $tid)
                ->where('status', 'completed')
                ->whereBetween('created_at', [$start, $end])
                ->sum('total');
            $label = $start->format('ga'); // e.g. "6am", "2pm"
            $hourlySales[] = ['hour' => $label, 'sales' => round((float) $sales, 2)];
        }

        // Alerts
        $alerts = [];
        if ($lowStockItems > 0) {
            $alerts[] = [
                'id'      => 'low-stock',
                'level'   => 'critical',
                'message' => "{$lowStockItems} ingredient(s) below reorder level.",
                'action'  => 'View',
                'route'   => '/app/inventory',
            ];
        }
        if ($voidsToday > 0) {
            $alerts[] = [
                'id'      => 'voids',
                'level'   => 'warning',
                'message' => "{$voidsToday} void/refund(s) today need review.",
                'action'  => 'Review',
                'route'   => '/app/approvals',
            ];
        }
        if ($pendingPurchaseOrders > 0) {
            $alerts[] = [
                'id'      => 'pending-po',
                'level'   => 'info',
                'message' => "{$pendingPurchaseOrders} purchase order(s) awaiting approval.",
                'action'  => 'View',
                'route'   => '/app/procurement',
            ];
        }

        return response()->json([
            'data' => [
                'todaySales'            => round((float) $todaySales, 2),
                'voidsToday'            => $voidsToday,
                'openShifts'            => $openShifts,
                'lowStockItems'         => $lowStockItems,
                'qrOrdersActive'        => 0, // placeholder — extend when QR orders are added
                'pendingPurchaseOrders' => $pendingPurchaseOrders,
                'hourlySales'           => $hourlySales,
                'alerts'                => $alerts,
            ],
        ]);
    }
}
