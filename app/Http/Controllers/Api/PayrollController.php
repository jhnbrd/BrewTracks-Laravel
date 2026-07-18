<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PayrollRun;
use App\Models\Employee;
use Illuminate\Http\Request;

class PayrollController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 25);
        $result = PayrollRun::where('tenant_id', $tid)->latest()->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total()]]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['periodStart' => 'required|date', 'periodEnd' => 'required|date']);
        $run = PayrollRun::create(['tenant_id' => $this->tid($request), 'period_start' => $data['periodStart'], 'period_end' => $data['periodEnd'], 'status' => 'draft', 'created_by' => $request->user()?->id]);
        return response()->json(['data' => $run], 201);
    }

    public function compute(Request $request, string $id)
    {
        $run = PayrollRun::where('tenant_id', $this->tid($request))->findOrFail($id);
        $employees = Employee::where('tenant_id', $run->tenant_id)->where('is_active', true)->with('payrollSettings')->get();

        $totalGross = 0;
        $totalDeductions = 0;

        $run->employees()->delete();
        foreach ($employees as $emp) {
            $settings = $emp->payrollSettings;
            $grossPay = $emp->base_salary;
            $deductions = ($settings?->sss_contribution ?? 0) + ($settings?->philhealth_contribution ?? 0) + ($settings?->pagibig_contribution ?? 0) + ($settings?->income_tax ?? 0);
            $netPay = max(0, $grossPay - $deductions);
            $totalGross += $grossPay;
            $totalDeductions += $deductions;
            $run->employees()->create(['employee_id' => $emp->id, 'gross_pay' => $grossPay, 'sss_deduction' => $settings?->sss_contribution ?? 0, 'philhealth_deduction' => $settings?->philhealth_contribution ?? 0, 'pagibig_deduction' => $settings?->pagibig_contribution ?? 0, 'income_tax_deduction' => $settings?->income_tax ?? 0, 'net_pay' => $netPay]);
        }

        $run->update(['status' => 'computed', 'total_gross' => $totalGross, 'total_deductions' => $totalDeductions, 'total_net' => $totalGross - $totalDeductions]);
        return response()->json(['data' => $run->load('employees')]);
    }

    public function approve(Request $request, string $id)
    {
        $run = PayrollRun::where('tenant_id', $this->tid($request))->where('status', 'computed')->findOrFail($id);
        $run->update(['status' => 'approved', 'approved_by' => $request->user()?->id, 'approved_at' => now()]);
        return response()->json(['data' => $run]);
    }

    public function release(Request $request, string $id)
    {
        $run = PayrollRun::where('tenant_id', $this->tid($request))->where('status', 'approved')->findOrFail($id);
        $run->update(['status' => 'released', 'released_at' => now()]);
        return response()->json(['data' => $run]);
    }
}
