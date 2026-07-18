<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class OrderItem extends Model
{
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'order_id', 'product_id', 'product_name', 'unit_price', 'quantity', 'discount_amount', 'total', 'options'];
    protected $casts = ['options' => 'array', 'unit_price' => 'float', 'total' => 'float'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function order() { return $this->belongsTo(Order::class); }
}
