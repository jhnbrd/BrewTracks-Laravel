<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class PayrollRunEmployee extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'payroll_run_employees';
    protected $fillable = ['id', 'payroll_run_id', 'employee_id', 'days_worked', 'hours_worked', 'overtime_hours', 'gross_pay', 'sss_deduction', 'philhealth_deduction', 'pagibig_deduction', 'income_tax_deduction', 'other_deductions', 'net_pay'];
    protected $casts = ['gross_pay' => 'float', 'net_pay' => 'float'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function employee() { return $this->belongsTo(Employee::class); }
}
