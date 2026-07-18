<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class OnboardingController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'cafeName'    => 'required|string|max:200',
            'slug'        => 'required|string|alpha_dash|unique:tenants,slug',
            'ownerEmail'  => 'required|email|unique:users,email',
            'ownerName'   => 'required|string',
            'password'    => 'required|min:6',
            'phone'       => 'nullable|string',
            'address'     => 'nullable|string',
        ]);

        $tenant = Tenant::create([
            'name'        => $data['cafeName'],
            'slug'        => $data['slug'],
            'owner_email' => $data['ownerEmail'],
            'plan'        => 'starter',
            'is_active'   => true,
        ]);

        $user = User::create([
            'tenant_id'            => $tenant->id,
            'full_name'            => $data['ownerName'],
            'username'             => $data['slug'],
            'email'                => $data['ownerEmail'],
            'password'             => Hash::make($data['password']),
            'role_name'            => 'tenant_owner',
            'must_change_password' => true,
            'is_active'            => true,
        ]);

        $token = $user->createToken('onboarding-token')->plainTextToken;

        return response()->json([
            'accessToken' => $token,
            'tenantId'    => $tenant->id,
            'user' => [
                'userId'   => $user->id,
                'fullName' => $user->full_name,
                'email'    => $user->email,
                'roleName' => $user->role_name,
            ],
        ], 201);
    }
}
