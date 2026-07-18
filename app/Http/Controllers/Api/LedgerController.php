<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LedgerEntry;
use Illuminate\Http\Request;

class LedgerController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $q = LedgerEntry::where('tenant_id', $tid);
        if ($request->filled('from')) $q->where('entry_date', '>=', $request->query('from'));
        if ($request->filled('to')) $q->where('entry_date', '<=', $request->query('to'));
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 50);
        $result = $q->latest('entry_date')->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total()]]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['type' => 'required|in:income,expense,adjustment', 'category' => 'nullable|string', 'amount' => 'required|numeric', 'description' => 'required|string', 'referenceNumber' => 'nullable|string', 'entryDate' => 'nullable|datetime']);
        $entry = LedgerEntry::create(['tenant_id' => $this->tid($request), 'type' => $data['type'], 'category' => $data['category'] ?? null, 'amount' => $data['amount'], 'description' => $data['description'], 'reference_number' => $data['referenceNumber'] ?? null, 'entry_date' => $data['entryDate'] ?? now(), 'status' => 'pending', 'created_by' => $request->user()?->id]);
        return response()->json(['data' => $entry], 201);
    }

    public function verify(Request $request, string $id)
    {
        $entry = LedgerEntry::where('tenant_id', $this->tid($request))->where('status', 'pending')->findOrFail($id);
        $entry->update(['status' => 'verified', 'verified_by' => $request->user()?->id]);
        return response()->json(['data' => $entry]);
    }

    public function void(Request $request, string $id)
    {
        $data = $request->validate(['voidReason' => 'required|string']);
        $entry = LedgerEntry::where('tenant_id', $this->tid($request))->whereIn('status', ['pending', 'verified'])->findOrFail($id);
        $entry->update(['status' => 'voided', 'void_reason' => $data['voidReason'], 'voided_by' => $request->user()?->id]);
        return response()->json(['data' => $entry]);
    }
}
