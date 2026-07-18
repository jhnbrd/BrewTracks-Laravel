<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Carbon;

class AuthController extends Controller
{
    /** POST /api/auth/lookup — Step 1: resolve user + tenant from username/email */
    public function lookup(Request $request)
    {
        $request->validate(['username' => 'required|string']);
        $username = $request->input('username');

        $user = User::where(function ($q) use ($username) {
                $q->where('username', $username)
                  ->orWhere('email', $username);
            })
            ->where('is_superadmin', false)
            ->where('is_active', true)
            ->with('tenant')
            ->first();

        if (!$user) {
            return response()->json(['message' => 'No account found with that username.'], 404);
        }

        return response()->json([
            'tenantId'    => $user->tenant_id,
            'tenantName'  => $user->tenant?->name,
            'tenantSlug'  => $user->tenant?->slug,
            'logoUrl'     => $user->tenant?->logo_url,
        ]);
    }

    /** POST /api/auth/login */
    public function login(Request $request)
    {
        $request->validate([
            'usernameOrEmail' => 'required|string',
            'password'        => 'required|string',
        ]);

        $tenantId = $request->header('X-Tenant-ID');
        $user = User::where(function ($q) use ($request) {
                $id = $request->input('usernameOrEmail');
                $q->where('username', $id)->orWhere('email', $id);
            })
            ->where('is_superadmin', false)
            ->when($tenantId, fn($q) => $q->where('tenant_id', $tenantId))
            ->first();

        if (!$user) {
            return response()->json(['message' => 'INVALID_CREDENTIALS'], 401);
        }

        if (!$user->is_active) {
            return response()->json(['message' => 'ACCOUNT_INACTIVE'], 403);
        }

        // Lockout check
        if ($user->locked_until && Carbon::now()->lt($user->locked_until)) {
            $secsLeft = Carbon::now()->diffInSeconds($user->locked_until);
            return response()->json(['message' => "ACCOUNT_LOCKED:{$secsLeft}"], 423);
        }

        if (!Hash::check($request->input('password'), $user->password)) {
            $user->increment('failed_login_attempts');
            if ($user->failed_login_attempts >= 5) {
                $user->update(['locked_until' => Carbon::now()->addMinutes(15)]);
            }
            $left = max(0, 5 - $user->failed_login_attempts);
            return response()->json(['message' => "INVALID_CREDENTIALS:{$left}"], 401);
        }

        // Reset lockout
        $user->update(['failed_login_attempts' => 0, 'locked_until' => null]);

        $token = $user->createToken('spa-token', ['*'], now()->addDays(30))->plainTextToken;

        $this->logAudit($user, 'login', 'Auth');

        return response()->json([
            'accessToken'        => $token,
            'mustChangePassword' => $user->must_change_password,
            'user' => [
                'userId'    => $user->id,
                'fullName'  => $user->full_name,
                'email'     => $user->email,
                'roleName'  => $user->role_name,
                'avatarUrl' => $user->avatar_url,
            ],
        ]);
    }

    /** POST /api/auth/logout */
    public function logout(Request $request)
    {
        $user = $request->user();
        if ($user) {
            $user->currentAccessToken()?->delete();
            $this->logAudit($user, 'logout', 'Auth');
        }
        return response()->json(['message' => 'Logged out']);
    }

    /** POST /api/auth/refresh — using Bearer token, returns same token info */
    public function refresh(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        return response()->json([
            'accessToken' => $request->bearerToken(),
            'user' => [
                'userId'    => $user->id,
                'fullName'  => $user->full_name,
                'email'     => $user->email,
                'roleName'  => $user->role_name,
                'avatarUrl' => $user->avatar_url,
            ],
        ]);
    }

    /** POST /api/auth/forgot-password */
    public function forgotPassword(Request $request)
    {
        $request->validate(['email' => 'required|email']);
        Password::sendResetLink($request->only('email'));
        return response()->json(['message' => 'If that email exists, a reset link has been sent.']);
    }

    /** POST /api/auth/reset-password */
    public function resetPassword(Request $request)
    {
        $request->validate([
            'token'    => 'required',
            'email'    => 'required|email',
            'password' => 'required|min:8|confirmed',
        ]);

        $status = Password::reset($request->only('email', 'password', 'password_confirmation', 'token'), function ($user, $password) {
            $user->forceFill(['password' => Hash::make($password), 'must_change_password' => false])->save();
        });

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['message' => 'Password reset successfully.']);
        }
        return response()->json(['message' => 'Invalid or expired reset token.'], 400);
    }

    /** POST /api/auth/change-password */
    public function changePassword(Request $request)
    {
        $request->validate([
            'currentPassword' => 'required',
            'newPassword'     => 'required|min:8|confirmed',
        ]);

        $user = $request->user();
        if (!Hash::check($request->input('currentPassword'), $user->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 400);
        }

        $user->update([
            'password'            => Hash::make($request->input('newPassword')),
            'must_change_password' => false,
        ]);

        return response()->json(['message' => 'Password changed successfully.']);
    }

    private function logAudit(User $user, string $action, string $module): void
    {
        AuditLog::create([
            'tenant_id'  => $user->tenant_id,
            'action'     => $action,
            'module'     => $module,
            'user_id'    => $user->id,
            'user_name'  => $user->full_name,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);
    }
}
