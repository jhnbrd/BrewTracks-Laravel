<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class PurchaseOrder extends Model {
    use SoftDeletes;
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'purchase_orders';
    protected $fillable = ['id', 'tenant_id', 'supplier_id', 'po_number', 'status', 'total_amount', 'expected_delivery', 'received_at', 'notes', 'created_by'];
    protected $casts = ['total_amount' => 'float', 'expected_delivery' => 'date', 'received_at' => 'date'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
    public function supplier() { return $this->belongsTo(Supplier::class); }
    public function items() { return $this->hasMany(PurchaseOrderItem::class); }
}
