<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Shift;
use App\Models\Roster;
use Illuminate\Http\Request;

class ShiftsController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $q = Shift::whereHas('employee', fn($q) => $q->where('tenant_id', $tid))->with('employee');
        if ($request->filled('date')) $q->whereDate('clock_in_at', $request->query('date'));
        $result = $q->latest()->paginate((int)$request->query('pageSize', 50));
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total()]]);
    }

    public function clockIn(Request $request)
    {
        $data = $request->validate(['employeeId' => 'required|uuid']);
        $emp = Employee::where('tenant_id', $this->tid($request))->findOrFail($data['employeeId']);
        $shift = Shift::create(['tenant_id' => $emp->tenant_id, 'employee_id' => $emp->id, 'clock_in_at' => now(), 'status' => 'active']);
        return response()->json(['data' => $shift]);
    }

    public function clockOut(Request $request)
    {
        $data = $request->validate(['employeeCode' => 'required|string', 'pin' => 'required|string']);
        $emp = Employee::where('tenant_id', $this->tid($request))->where('employee_code', $data['employeeCode'])->first();
        if (!$emp || $emp->pin !== $data['pin']) {
            return response()->json(['message' => 'Invalid employee code or PIN.'], 401);
        }
        $shift = Shift::where('employee_id', $emp->id)->where('status', 'active')->latest()->first();
        if (!$shift) return response()->json(['message' => 'No active shift found.'], 404);
        $hours = now()->diffInMinutes($shift->clock_in_at) / 60;
        $shift->update(['clock_out_at' => now(), 'status' => 'closed', 'hours_worked' => round($hours, 2)]);
        return response()->json(['data' => $shift]);
    }

    public function clockInByPin(Request $request)
    {
        $data = $request->validate(['employeeCode' => 'required|string', 'pin' => 'required|string']);
        $emp = Employee::where('tenant_id', $this->tid($request))->where('employee_code', $data['employeeCode'])->first();
        if (!$emp || $emp->pin !== $data['pin']) {
            return response()->json(['message' => 'Invalid employee code or PIN.'], 401);
        }
        $shift = Shift::create(['tenant_id' => $emp->tenant_id, 'employee_id' => $emp->id, 'clock_in_at' => now(), 'status' => 'active']);
        return response()->json(['data' => $shift]);
    }

    public function clockOutByPin(Request $request){ return $this->clockOut($request); }

    public function roster(Request $request)
    {
        $tid = $this->tid($request);
        $roster = \DB::table('roster')->where('tenant_id', $tid)->where('is_active', true)->get();
        return response()->json(['data' => $roster]);
    }

    public function addSchedule(Request $request)
    {
        $data = $request->validate(['employeeId' => 'required|uuid', 'dayOfWeek' => 'required|integer|min:0|max:6', 'startTime' => 'required|string', 'endTime' => 'required|string']);
        $tid = $this->tid($request);
        $id = \Illuminate\Support\Str::uuid()->toString();
        \DB::table('roster')->insert(['id' => $id, 'tenant_id' => $tid, 'employee_id' => $data['employeeId'], 'day_of_week' => $data['dayOfWeek'], 'start_time' => $data['startTime'], 'end_time' => $data['endTime'], 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        return response()->json(['data' => \DB::table('roster')->where('id', $id)->first()], 201);
    }

    public function deleteSchedule(Request $request, string $id)
    {
        \DB::table('roster')->where('id', $id)->delete();
        return response()->json(['message' => 'Schedule removed.']);
    }
}
