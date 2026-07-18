<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Shift extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'employee_id', 'clock_in_at', 'clock_out_at', 'hours_worked', 'status', 'notes'];
    protected $casts = ['clock_in_at' => 'datetime', 'clock_out_at' => 'datetime', 'hours_worked' => 'float'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function employee() { return $this->belongsTo(Employee::class); }
}
