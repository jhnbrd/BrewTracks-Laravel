<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Supplier;
use Illuminate\Http\Request;

class ProcurementController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    // Purchase Orders
    public function orders(Request $request)
    {
        $tid = $this->tid($request);
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 25);
        $result = PurchaseOrder::where('tenant_id', $tid)->with('supplier', 'items')->latest()->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total()]]);
    }

    public function createOrder(Request $request)
    {
        $data = $request->validate(['supplierId' => 'nullable|uuid', 'expectedDelivery' => 'nullable|date', 'notes' => 'nullable|string', 'items' => 'required|array', 'items.*.itemName' => 'required|string', 'items.*.quantity' => 'required|numeric', 'items.*.unit' => 'required|string', 'items.*.unitPrice' => 'required|numeric']);
        $tid = $this->tid($request);
        $total = collect($data['items'])->sum(fn($i) => $i['quantity'] * $i['unitPrice']);
        $po = PurchaseOrder::create(['tenant_id' => $tid, 'supplier_id' => $data['supplierId'] ?? null, 'po_number' => 'PO-' . strtoupper(\Str::random(8)), 'status' => 'pending', 'total_amount' => $total, 'expected_delivery' => $data['expectedDelivery'] ?? null, 'notes' => $data['notes'] ?? null, 'created_by' => $request->user()?->id]);
        foreach ($data['items'] as $item) {
            PurchaseOrderItem::create(['purchase_order_id' => $po->id, 'ingredient_id' => $item['ingredientId'] ?? null, 'item_name' => $item['itemName'], 'quantity' => $item['quantity'], 'unit' => $item['unit'], 'unit_price' => $item['unitPrice'], 'total' => $item['quantity'] * $item['unitPrice']]);
        }
        return response()->json(['data' => $po->load('items', 'supplier')], 201);
    }

    public function receivePO(Request $request, string $id)
    {
        $po = PurchaseOrder::where('tenant_id', $this->tid($request))->where('status', 'pending')->findOrFail($id);
        $po->update(['status' => 'received', 'received_at' => now()]);
        return response()->json(['data' => $po]);
    }

    public function cancelPO(Request $request, string $id)
    {
        $po = PurchaseOrder::where('tenant_id', $this->tid($request))->where('status', 'pending')->findOrFail($id);
        $po->update(['status' => 'cancelled']);
        return response()->json(['data' => $po]);
    }

    // Suppliers
    public function suppliers(Request $request)
    {
        $suppliers = Supplier::where('tenant_id', $this->tid($request))->where('is_active', true)->orderBy('name')->get();
        return response()->json(['data' => $suppliers]);
    }

    public function createSupplier(Request $request)
    {
        $data = $request->validate(['name' => 'required|string', 'contactPerson' => 'nullable|string', 'email' => 'nullable|email', 'phone' => 'nullable|string', 'address' => 'nullable|string']);
        $sup = Supplier::create(['tenant_id' => $this->tid($request), 'name' => $data['name'], 'contact_person' => $data['contactPerson'] ?? null, 'email' => $data['email'] ?? null, 'phone' => $data['phone'] ?? null, 'address' => $data['address'] ?? null]);
        return response()->json(['data' => $sup], 201);
    }

    public function updateSupplier(Request $request, string $id)
    {
        $sup = Supplier::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate(['name' => 'sometimes|string', 'contactPerson' => 'nullable|string', 'email' => 'nullable|email', 'phone' => 'nullable|string', 'address' => 'nullable|string']);
        $sup->update(array_filter(['name' => $data['name'] ?? null, 'contact_person' => $data['contactPerson'] ?? null, 'email' => $data['email'] ?? null, 'phone' => $data['phone'] ?? null, 'address' => $data['address'] ?? null], fn($v) => !is_null($v)));
        return response()->json(['data' => $sup]);
    }
}
