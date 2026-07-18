<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class OrdersController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $scope = $request->query('scope', 'day');
        $status = $request->query('status');
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 25);

        $start = match($scope) {
            'week'  => now()->startOfWeek(),
            'month' => now()->startOfMonth(),
            'all'   => null,
            default => today(),
        };

        $q = Order::where('tenant_id', $tid)->with('items');
        if ($start) $q->where('created_at', '>=', $start);
        if ($status) $q->where('status', $status);
        $result = $q->latest()->paginate($pageSize, ['*'], 'page', $page);

        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total(), 'page' => $page, 'pageSize' => $pageSize]]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'items'         => 'required|array',
            'items.*.productName' => 'required|string',
            'items.*.unitPrice'   => 'required|numeric',
            'items.*.quantity'    => 'required|integer|min:1',
            'items.*.total'       => 'required|numeric',
            'paymentMethod' => 'required|string',
            'total'         => 'required|numeric',
            'subtotal'      => 'required|numeric',
            'discountAmount' => 'nullable|numeric',
            'amountTendered' => 'nullable|numeric',
        ]);

        $order = Order::create([
            'tenant_id'      => $this->tid($request),
            'status'         => 'completed',
            'subtotal'       => $data['subtotal'],
            'discount_amount' => $data['discountAmount'] ?? 0,
            'total'          => $data['total'],
            'payment_method' => $data['paymentMethod'],
            'amount_tendered' => $data['amountTendered'] ?? null,
            'change_amount'  => isset($data['amountTendered']) ? $data['amountTendered'] - $data['total'] : null,
            'processed_by'   => $request->user()?->id,
        ]);

        foreach ($data['items'] as $item) {
            OrderItem::create([
                'order_id'       => $order->id,
                'product_id'     => $item['productId'] ?? null,
                'product_name'   => $item['productName'],
                'unit_price'     => $item['unitPrice'],
                'quantity'       => $item['quantity'],
                'discount_amount' => $item['discountAmount'] ?? 0,
                'total'          => $item['total'],
                'options'        => $item['options'] ?? null,
            ]);
        }

        return response()->json(['data' => $order->load('items')], 201);
    }

    public function void(Request $request, string $id)
    {
        $order = Order::where('tenant_id', $this->tid($request))->where('status', 'completed')->findOrFail($id);
        $data = $request->validate(['reason' => 'required|string']);
        $order->update(['status' => 'void_pending', 'void_reason' => $data['reason'], 'voided_by' => $request->user()?->id]);
        return response()->json($order);
    }

    public function approveVoid(Request $request, string $id)
    {
        $order = Order::where('tenant_id', $this->tid($request))->where('status', 'void_pending')->findOrFail($id);
        $order->update(['status' => 'voided', 'void_approved_by' => $request->user()?->id, 'voided_at' => now()]);
        return response()->json($order);
    }

    public function rejectVoid(Request $request, string $id)
    {
        $order = Order::where('tenant_id', $this->tid($request))->where('status', 'void_pending')->findOrFail($id);
        $order->update(['status' => 'completed', 'void_reason' => null]);
        return response()->json($order);
    }
}
