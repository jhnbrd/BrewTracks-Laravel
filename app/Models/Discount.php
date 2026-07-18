<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Discount extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'name', 'type', 'value', 'code', 'is_active', 'valid_from', 'valid_until'];
    protected $casts = ['is_active' => 'boolean', 'value' => 'float', 'valid_from' => 'date', 'valid_until' => 'date'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
