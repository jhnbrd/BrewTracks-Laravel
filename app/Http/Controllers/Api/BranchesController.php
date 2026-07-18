<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use Illuminate\Http\Request;

class BranchesController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        return response()->json(['data' => Branch::where('tenant_id', $this->tid($request))->where('is_active', true)->orderBy('name')->get()]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => 'required|string', 'address' => 'nullable|string', 'phone' => 'nullable|string', 'manager' => 'nullable|string']);
        return response()->json(['data' => Branch::create(['tenant_id' => $this->tid($request), ...$data])], 201);
    }

    public function update(Request $request, string $id)
    {
        $branch = Branch::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate(['name' => 'sometimes|string', 'address' => 'nullable|string', 'phone' => 'nullable|string', 'manager' => 'nullable|string', 'isActive' => 'boolean']);
        $branch->update(array_filter(['name' => $data['name'] ?? null, 'address' => $data['address'] ?? null, 'phone' => $data['phone'] ?? null, 'manager' => $data['manager'] ?? null, 'is_active' => $data['isActive'] ?? null], fn($v) => !is_null($v)));
        return response()->json(['data' => $branch]);
    }

    public function destroy(Request $request, string $id)
    {
        Branch::where('tenant_id', $this->tid($request))->findOrFail($id)->delete();
        return response()->json(['message' => 'Branch deleted.']);
    }
}
