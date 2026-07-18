<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class IngredientBatch extends Model
{
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'ingredient_id', 'quantity', 'cost_per_unit', 'expiry_date', 'batch_code', 'supplier'];
    protected $casts = ['quantity' => 'float', 'cost_per_unit' => 'float', 'expiry_date' => 'date'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function ingredient() { return $this->belongsTo(Ingredient::class); }
}
