<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable, SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id', 'tenant_id', 'full_name', 'username', 'email', 'password',
        'role_name', 'pin', 'avatar_url', 'is_active', 'is_superadmin',
        'must_change_password', 'failed_login_attempts', 'locked_until',
    ];

    protected $hidden = ['password', 'remember_token', 'pin'];

    protected $casts = [
        'is_active' => 'boolean',
        'is_superadmin' => 'boolean',
        'must_change_password' => 'boolean',
        'locked_until' => 'datetime',
        'email_verified_at' => 'datetime',
    ];

    protected static function boot(): void
    {
        parent::boot();
        static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString());
    }

    public function tenant() { return $this->belongsTo(Tenant::class); }
    public function employee() { return $this->hasOne(Employee::class); }
}
