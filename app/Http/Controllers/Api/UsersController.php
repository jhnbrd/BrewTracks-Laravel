<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UsersController extends Controller
{
    private function tid(Request $r): string { return $r->header('X-Tenant-ID') ?? $r->user()?->tenant_id ?? ''; }

    public function index(Request $request)
    {
        $tid = $this->tid($request);
        $page = (int)$request->query('page', 1);
        $pageSize = (int)$request->query('pageSize', 50);
        $result = User::where('tenant_id', $tid)->where('is_superadmin', false)->paginate($pageSize, ['*'], 'page', $page);
        return response()->json(['data' => ['items' => $result->items(), 'totalCount' => $result->total()]]);
    }

    public function store(Request $request)
    {
        $tid = $this->tid($request);
        $data = $request->validate(['fullName' => 'required|string', 'email' => 'required|email|unique:users,email', 'username' => 'required|string|unique:users,username', 'roleName' => 'required|string', 'password' => 'required|min:6']);
        $user = User::create(['tenant_id' => $tid, 'full_name' => $data['fullName'], 'email' => $data['email'], 'username' => $data['username'], 'password' => Hash::make($data['password']), 'role_name' => $data['roleName'], 'must_change_password' => true]);
        return response()->json(['data' => $user], 201);
    }

    public function update(Request $request, string $id)
    {
        $user = User::where('tenant_id', $this->tid($request))->findOrFail($id);
        $data = $request->validate(['fullName' => 'sometimes|string', 'email' => 'sometimes|email|unique:users,email,'.$id, 'roleName' => 'sometimes|string', 'isActive' => 'boolean', 'avatarUrl' => 'nullable|string']);
        $user->update(array_filter(['full_name' => $data['fullName'] ?? null, 'email' => $data['email'] ?? null, 'role_name' => $data['roleName'] ?? null, 'is_active' => $data['isActive'] ?? null, 'avatar_url' => $data['avatarUrl'] ?? null], fn($v) => !is_null($v)));
        return response()->json(['data' => $user]);
    }

    public function roles()
    {
        return response()->json(['data' => [
            ['key' => 'tenant_owner', 'label' => 'Cafe Owner', 'description' => 'Full access to all tenant modules'],
            ['key' => 'manager', 'label' => 'Manager', 'description' => 'Shop operations manager'],
            ['key' => 'barista', 'label' => 'Barista / Cashier', 'description' => 'POS, clock in/out'],
            ['key' => 'inventory_manager', 'label' => 'Inventory Manager', 'description' => 'Stock, procurement'],
            ['key' => 'hr_accountant', 'label' => 'HR / Accountant', 'description' => 'Payroll, finance'],
        ]]);
    }

    /** GET /users/profile — current authenticated user's profile */
    public function myProfile(Request $request)
    {
        $user = $request->user();
        return response()->json(['data' => [
            'id'        => $user->id,
            'fullName'  => $user->full_name,
            'email'     => $user->email,
            'username'  => $user->username,
            'roleName'  => $user->role_name,
            'avatarUrl' => $user->avatar_url,
            'isActive'  => $user->is_active,
        ]]);
    }

    /** PUT /users/profile — update current authenticated user's profile */
    public function updateMyProfile(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'fullName'  => 'sometimes|string|max:120',
            'email'     => 'sometimes|email|unique:users,email,' . $user->id,
            'avatarUrl' => 'nullable|string|max:500',
        ]);

        $user->update(array_filter([
            'full_name'  => $data['fullName'] ?? null,
            'email'      => $data['email'] ?? null,
            'avatar_url' => $data['avatarUrl'] ?? null,
        ], fn($v) => !is_null($v)));

        return response()->json(['data' => $user]);
    }

    /** POST /users/{id}/unlock — clear lockout (reset failed_login_count) */
    public function unlock(Request $request, string $id)
    {
        $user = User::where('tenant_id', $this->tid($request))->findOrFail($id);
        $user->update([
            'failed_login_count' => 0,
            'locked_until'       => null,
        ]);
        return response()->json(['message' => 'User unlocked.']);
    }
}
