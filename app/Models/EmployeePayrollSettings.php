<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class EmployeePayrollSettings extends Model
{
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'employee_payroll_settings';
    protected $fillable = ['id', 'employee_id', 'sss_contribution', 'philhealth_contribution', 'pagibig_contribution', 'income_tax', 'overtime_rate_multiplier', 'holiday_rate_multiplier', 'allowances', 'deductions'];
    protected $casts = ['allowances' => 'array', 'deductions' => 'array'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function employee() { return $this->belongsTo(Employee::class); }
}
