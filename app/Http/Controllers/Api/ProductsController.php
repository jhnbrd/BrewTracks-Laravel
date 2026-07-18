<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use Illuminate\Http\Request;

class ProductsController extends Controller
{
    private function tid(Request $r): string
    {
        return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? '';
    }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $query = Product::where('tenant_id', $tid)->where('is_archived', false)->with('category');

        if ($request->filled('categoryId')) $query->where('category_id', $request->input('categoryId'));
        if ($request->filled('search')) $query->where('name', 'like', '%' . $request->input('search') . '%');

        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 50);
        $result = $query->orderBy('sort_order')->orderBy('name')->paginate($pageSize, ['*'], 'page', $page);

        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total(), 'page' => $page, 'pageSize' => $pageSize]]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'name'        => 'required|string|max:200',
            'price'       => 'required|numeric|min:0',
            'cost'        => 'nullable|numeric|min:0',
            'categoryId'  => 'nullable|uuid',
            'description' => 'nullable|string',
            'imageUrl'    => 'nullable|string',
            'isAvailable' => 'boolean',
        ]);
        $product = Product::create([
            'tenant_id'   => $this->tid($request),
            'name'        => $data['name'],
            'price'       => $data['price'],
            'cost'        => $data['cost'] ?? 0,
            'category_id' => $data['categoryId'] ?? null,
            'description' => $data['description'] ?? null,
            'image_url'   => $data['imageUrl'] ?? null,
            'is_available' => $data['isAvailable'] ?? true,
        ]);
        return response()->json(['data' => $product->load('category')], 201);
    }

    public function update(Request $request, string $id)
    {
        $product = Product::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate([
            'name'        => 'sometimes|string|max:200',
            'price'       => 'sometimes|numeric|min:0',
            'cost'        => 'nullable|numeric|min:0',
            'categoryId'  => 'nullable|uuid',
            'description' => 'nullable|string',
            'imageUrl'    => 'nullable|string',
            'isAvailable' => 'boolean',
        ]);
        $product->update([
            'name'        => $data['name'] ?? $product->name,
            'price'       => $data['price'] ?? $product->price,
            'cost'        => $data['cost'] ?? $product->cost,
            'category_id' => array_key_exists('categoryId', $data) ? $data['categoryId'] : $product->category_id,
            'description' => $data['description'] ?? $product->description,
            'image_url'   => $data['imageUrl'] ?? $product->image_url,
            'is_available' => $data['isAvailable'] ?? $product->is_available,
        ]);
        return response()->json(['data' => $product->load('category')]);
    }

    public function destroy(Request $request, string $id)
    {
        $product = Product::where('tenant_id', $this->tid($request))->findOrFail($id);
        $product->update(['is_archived' => true]);
        $product->delete();
        return response()->json(['message' => 'Product archived.']);
    }

    // --- Categories ---

    public function categories(Request $request)
    {
        $cats = ProductCategory::where('tenant_id', $this->tid($request))
            ->where('is_active', true)->orderBy('sort_order')->get();
        return response()->json(['data' => $cats]);
    }

    public function storeCategory(Request $request)
    {
        $data = $request->validate(['name' => 'required|string|max:100', 'color' => 'nullable|string', 'description' => 'nullable|string']);
        $cat = ProductCategory::create(['tenant_id' => $this->tid($request), ...$data]);
        return response()->json(['data' => $cat], 201);
    }

    public function updateCategory(Request $request, string $id)
    {
        $cat = ProductCategory::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate(['name' => 'sometimes|string|max:100', 'color' => 'nullable|string', 'description' => 'nullable|string', 'isActive' => 'boolean']);
        $cat->update(['name' => $data['name'] ?? $cat->name, 'color' => $data['color'] ?? $cat->color, 'is_active' => $data['isActive'] ?? $cat->is_active]);
        return response()->json(['data' => $cat]);
    }

    public function destroyCategory(Request $request, string $id)
    {
        ProductCategory::where('tenant_id', $this->tid($request))->findOrFail($id)->delete();
        return response()->json(['message' => 'Category deleted.']);
    }
}
