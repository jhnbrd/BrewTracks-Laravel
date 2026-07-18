<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ingredient;
use App\Models\IngredientBatch;
use App\Models\IndirectCost;
use Illuminate\Http\Request;

class InventoryController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function ingredients(Request $request)
    {
        $q = Ingredient::where('tenant_id', $this->tid($request))->where('is_active', true);
        if ($request->filled('search')) $q->where('name', 'like', '%'.$request->input('search').'%');
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 50);
        $result = $q->orderBy('name')->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total(), 'page' => $page, 'pageSize' => $pageSize]]);
    }

    public function storeIngredient(Request $request)
    {
        $data = $request->validate(['name' => 'required|string', 'quantity' => 'required|numeric', 'unit' => 'required|string', 'reorderLevel' => 'required|numeric', 'costPerUnit' => 'nullable|numeric']);
        $ing = Ingredient::create(['tenant_id' => $this->tid($request), 'name' => $data['name'], 'quantity' => $data['quantity'], 'unit' => $data['unit'], 'reorder_level' => $data['reorderLevel'], 'cost_per_unit' => $data['costPerUnit'] ?? 0]);
        return response()->json(['data' => $ing], 201);
    }

    public function updateIngredient(Request $request, string $id)
    {
        $ing = Ingredient::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate(['name' => 'sometimes|string', 'quantity' => 'sometimes|numeric', 'unit' => 'sometimes|string', 'reorderLevel' => 'sometimes|numeric', 'costPerUnit' => 'nullable|numeric']);
        $ing->update(array_filter(['name' => $data['name'] ?? null, 'quantity' => $data['quantity'] ?? null, 'unit' => $data['unit'] ?? null, 'reorder_level' => $data['reorderLevel'] ?? null, 'cost_per_unit' => $data['costPerUnit'] ?? null], fn($v) => !is_null($v)));
        return response()->json(['data' => $ing]);
    }

    public function adjustStock(Request $request)
    {
        $data = $request->validate(['ingredientId' => 'required|uuid', 'quantity' => 'required|numeric', 'reason' => 'nullable|string']);
        $ing = Ingredient::where('tenant_id', $this->tid($request))->findOrFail($data['ingredientId']);
        $ing->increment('quantity', (float)$data['quantity']);
        return response()->json(['data' => $ing->fresh()]);
    }

    public function batches(Request $request)
    {
        $tid = $this->tid($request);
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 25);
        $result = IngredientBatch::whereHas('ingredient', fn($q) => $q->where('tenant_id', $tid))->with('ingredient')->orderBy('created_at', 'desc')->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total()]]);
    }

    public function storeBatch(Request $request)
    {
        $data = $request->validate(['ingredientId' => 'required|uuid', 'quantity' => 'required|numeric', 'costPerUnit' => 'nullable|numeric', 'expiryDate' => 'nullable|date', 'batchCode' => 'nullable|string', 'supplier' => 'nullable|string']);
        $ing = Ingredient::where('tenant_id', $this->tid($request))->findOrFail($data['ingredientId']);
        $batch = IngredientBatch::create(['tenant_id' => $ing->tenant_id, 'ingredient_id' => $ing->id, 'quantity' => $data['quantity'], 'cost_per_unit' => $data['costPerUnit'] ?? 0, 'expiry_date' => $data['expiryDate'] ?? null, 'batch_code' => $data['batchCode'] ?? null, 'supplier' => $data['supplier'] ?? null]);
        $ing->increment('quantity', (float)$data['quantity']);
        return response()->json(['data' => $batch], 201);
    }

    public function indirectCosts(Request $request)
    {
        $costs = IndirectCost::where('tenant_id', $this->tid($request))->where('is_active', true)->orderBy('name')->get();
        return response()->json(['data' => $costs]);
    }

    public function storeIndirectCost(Request $request)
    {
        $data = $request->validate(['name' => 'required|string', 'amount' => 'required|numeric', 'type' => 'required|in:fixed,monthly,per_unit', 'category' => 'nullable|string']);
        $cost = IndirectCost::create(['tenant_id' => $this->tid($request), ...$data]);
        return response()->json(['data' => $cost], 201);
    }

    public function updateIndirectCost(Request $request, string $id)
    {
        $cost = IndirectCost::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate([
            'name'           => 'sometimes|string',
            'amount'         => 'sometimes|numeric',
            'type'           => 'sometimes|string',
            'isActive'       => 'sometimes|boolean',
            'status'         => 'sometimes|in:pending,approved,rejected',
            'rejectedReason' => 'nullable|string|max:255',
        ]);

        $updates = [];
        if (isset($data['name']))           $updates['name']            = $data['name'];
        if (isset($data['amount']))         $updates['amount']          = $data['amount'];
        if (isset($data['type']))           $updates['type']            = $data['type'];
        if (isset($data['isActive']))       $updates['is_active']       = $data['isActive'];
        if (isset($data['status']))         $updates['status']          = $data['status'];
        if (isset($data['rejectedReason'])) $updates['rejected_reason'] = $data['rejectedReason'];

        $cost->update($updates);
        return response()->json(['data' => $cost->fresh()]);
    }
}
