<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class PayrollRun extends Model
{
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'period_start', 'period_end', 'status', 'total_gross', 'total_deductions', 'total_net', 'created_by', 'approved_by', 'approved_at', 'released_at'];
    protected $casts = ['period_start' => 'date', 'period_end' => 'date', 'approved_at' => 'datetime', 'released_at' => 'datetime', 'total_gross' => 'float', 'total_deductions' => 'float', 'total_net' => 'float'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function employees() { return $this->hasMany(PayrollRunEmployee::class); }
}
