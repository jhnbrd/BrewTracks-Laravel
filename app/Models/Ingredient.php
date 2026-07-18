<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Ingredient extends Model
{
    use SoftDeletes;
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'name', 'quantity', 'reorder_level', 'unit', 'cost_per_unit', 'category', 'is_active'];
    protected $casts = ['quantity' => 'float', 'reorder_level' => 'float', 'cost_per_unit' => 'float', 'is_active' => 'boolean'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function batches() { return $this->hasMany(IngredientBatch::class); }
}
