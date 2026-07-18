<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BillingController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $billing = DB::table('billing_plans')->where('tenant_id', $tid)->first();
        return response()->json(['data' => $billing ?? ['plan_name' => 'starter', 'status' => 'active', 'amount' => 0]]);
    }

    public function update(Request $request)
    {
        $tid = $this->tid($request);
        $data = $request->validate(['planName' => 'required|in:starter,pro,enterprise']);
        $amount = match($data['planName']) { 'pro' => 999, 'enterprise' => 2999, default => 0 };
        DB::table('billing_plans')->updateOrInsert(['tenant_id' => $tid], ['plan_name' => $data['planName'], 'amount' => $amount, 'status' => 'active', 'billing_cycle' => 'monthly', 'updated_at' => now(), 'created_at' => now()]);
        return response()->json(['message' => 'Billing plan updated.']);
    }
}
