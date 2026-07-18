<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Employee extends Model
{
    use SoftDeletes;
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'user_id', 'full_name', 'employee_code', 'position', 'department', 'employment_type', 'base_salary', 'hourly_rate', 'pin', 'is_active', 'hired_at'];
    protected $casts = ['is_active' => 'boolean', 'base_salary' => 'float', 'hourly_rate' => 'float', 'hired_at' => 'date'];
    protected $hidden = ['pin'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function payrollSettings() { return $this->hasOne(EmployeePayrollSettings::class); }
    public function user() { return $this->belongsTo(User::class); }
    public function shifts() { return $this->hasMany(Shift::class); }
}
