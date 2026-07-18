<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\EmployeePayrollSettings;
use Illuminate\Http\Request;

class EmployeesController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 50);
        $result = Employee::where('tenant_id', $tid)->where('is_active', true)->with('user')->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total(), 'page' => $page, 'pageSize' => $pageSize]]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['fullName' => 'required|string', 'position' => 'required|string', 'employmentType' => 'required|string', 'baseSalary' => 'nullable|numeric', 'hourlyRate' => 'nullable|numeric', 'department' => 'nullable|string', 'hiredAt' => 'nullable|date', 'pin' => 'nullable|string|max:10']);
        $code = 'EMP-' . strtoupper(\Str::random(6));
        $emp = Employee::create(['tenant_id' => $this->tid($request), 'full_name' => $data['fullName'], 'employee_code' => $code, 'position' => $data['position'], 'employment_type' => $data['employmentType'], 'base_salary' => $data['baseSalary'] ?? 0, 'hourly_rate' => $data['hourlyRate'] ?? 0, 'department' => $data['department'] ?? null, 'hired_at' => $data['hiredAt'] ?? null, 'pin' => $data['pin'] ?? null]);
        return response()->json(['data' => $emp], 201);
    }

    public function update(Request $request, string $id)
    {
        $emp = Employee::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate(['fullName' => 'sometimes|string', 'position' => 'sometimes|string', 'baseSalary' => 'nullable|numeric', 'hourlyRate' => 'nullable|numeric', 'department' => 'nullable|string', 'isActive' => 'boolean', 'pin' => 'nullable|string|max:10']);
        $emp->update(array_filter(['full_name' => $data['fullName'] ?? null, 'position' => $data['position'] ?? null, 'base_salary' => $data['baseSalary'] ?? null, 'hourly_rate' => $data['hourlyRate'] ?? null, 'department' => $data['department'] ?? null, 'is_active' => $data['isActive'] ?? null, 'pin' => $data['pin'] ?? null], fn($v) => !is_null($v)));
        return response()->json(['data' => $emp]);
    }

    public function destroy(Request $request, string $id)
    {
        $emp = Employee::where('tenant_id', $this->tid($request))->findOrFail($id);
        $emp->update(['is_active' => false]);
        return response()->json(['message' => 'Employee deactivated.']);
    }

    public function payrollSettings(Request $request, string $id)
    {
        $emp = Employee::where('tenant_id', $this->tid($request))->findOrFail($id);
        $settings = $emp->payrollSettings ?? EmployeePayrollSettings::create(['employee_id' => $emp->id]);
        return response()->json(['data' => $settings]);
    }

    public function updatePayrollSettings(Request $request, string $id)
    {
        $emp = Employee::where('tenant_id', $this->tid($request))->findOrFail($id);
        $settings = $emp->payrollSettings ?? new EmployeePayrollSettings(['employee_id' => $emp->id]);
        $data = $request->validate(['sssContribution' => 'nullable|numeric', 'philhealthContribution' => 'nullable|numeric', 'pagibigContribution' => 'nullable|numeric', 'incomeTax' => 'nullable|numeric', 'overtimeRateMultiplier' => 'nullable|numeric', 'holidayRateMultiplier' => 'nullable|numeric', 'allowances' => 'nullable|array', 'deductions' => 'nullable|array']);
        $settings->fill(['sss_contribution' => $data['sssContribution'] ?? $settings->sss_contribution, 'philhealth_contribution' => $data['philhealthContribution'] ?? $settings->philhealth_contribution, 'pagibig_contribution' => $data['pagibigContribution'] ?? $settings->pagibig_contribution, 'income_tax' => $data['incomeTax'] ?? $settings->income_tax, 'overtime_rate_multiplier' => $data['overtimeRateMultiplier'] ?? $settings->overtime_rate_multiplier ?? 1.25, 'holiday_rate_multiplier' => $data['holidayRateMultiplier'] ?? $settings->holiday_rate_multiplier ?? 2.0, 'allowances' => $data['allowances'] ?? $settings->allowances, 'deductions' => $data['deductions'] ?? $settings->deductions]);
        $settings->save();
        return response()->json(['data' => $settings]);
    }
}
