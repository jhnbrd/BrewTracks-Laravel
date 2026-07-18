<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class IndirectCost extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'indirect_costs';
    protected $fillable = ['id', 'tenant_id', 'name', 'amount', 'type', 'category', 'is_active', 'status', 'rejected_reason'];
    protected $casts = ['amount' => 'float', 'is_active' => 'boolean'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
