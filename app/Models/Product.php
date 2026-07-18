<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Product extends Model
{
    use SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id', 'tenant_id', 'category_id', 'name', 'description',
        'price', 'cost', 'image_url', 'sku', 'is_available', 'is_archived', 'sort_order', 'options',
    ];

    protected $casts = [
        'price' => 'float', 'cost' => 'float',
        'is_available' => 'boolean', 'is_archived' => 'boolean',
        'options' => 'array',
    ];

    protected static function boot(): void
    {
        parent::boot();
        static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString());
    }

    public function category() { return $this->belongsTo(ProductCategory::class, 'category_id'); }
    public function tenant() { return $this->belongsTo(Tenant::class); }
}
