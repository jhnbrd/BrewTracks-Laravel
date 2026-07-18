<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class ApprovalsController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function voidRequests(Request $request)
    {
        $tid = $this->tid($request);
        $orders = Order::where('tenant_id', $tid)->where('status', 'void_pending')->with('items')->latest()->get();
        return response()->json(['data' => $orders]);
    }
}
