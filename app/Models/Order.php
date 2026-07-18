<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Order extends Model
{
    use SoftDeletes;

    protected $keyType = 'string';
    public $incrementing = false;

    protected $fillable = [
        'id', 'tenant_id', 'order_number', 'status', 'subtotal', 'discount_amount',
        'tax_amount', 'total', 'payment_method', 'amount_tendered', 'change_amount',
        'customer_name', 'table_number', 'notes', 'void_reason',
        'processed_by', 'voided_by', 'void_approved_by', 'voided_at',
    ];

    protected $casts = [
        'subtotal' => 'float', 'discount_amount' => 'float',
        'tax_amount' => 'float', 'total' => 'float',
        'voided_at' => 'datetime',
    ];

    protected static function boot(): void
    {
        parent::boot();
        static::creating(function ($m) {
            $m->id = $m->id ?: Str::uuid()->toString();
            if (!$m->order_number) {
                $m->order_number = 'ORD-' . strtoupper(Str::random(8));
            }
        });
    }

    public function items() { return $this->hasMany(OrderItem::class); }
    public function tenant() { return $this->belongsTo(Tenant::class); }
}
