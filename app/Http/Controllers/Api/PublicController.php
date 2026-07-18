<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicController extends Controller
{
    public function store(Request $request, string $tenantSlug)
    {
        $tenant = Tenant::where('slug', $tenantSlug)->where('is_active', true)->firstOrFail();
        $cafePage = DB::table('cafe_pages')->where('tenant_id', $tenant->id)->where('is_published', true)->first();
        $products = Product::where('tenant_id', $tenant->id)->where('is_available', true)->where('is_archived', false)->with('category')->orderBy('sort_order')->get();
        $categories = \App\Models\ProductCategory::where('tenant_id', $tenant->id)->where('is_active', true)->orderBy('sort_order')->get();

        return response()->json([
            'data' => [
                'tenant'     => ['name' => $tenant->name, 'slug' => $tenant->slug, 'logo_url' => $tenant->logo_url],
                'cafePage'   => $cafePage,
                'products'   => $products,
                'categories' => $categories,
            ]
        ]);
    }
}
