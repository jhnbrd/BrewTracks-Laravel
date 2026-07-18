<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class PurchaseOrderItem extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'purchase_order_items';
    protected $fillable = ['id', 'purchase_order_id', 'ingredient_id', 'item_name', 'quantity', 'unit', 'unit_price', 'total'];
    protected $casts = ['quantity' => 'float', 'unit_price' => 'float', 'total' => 'float'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
