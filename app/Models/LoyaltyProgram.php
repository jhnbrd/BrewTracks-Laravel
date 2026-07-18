<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class LoyaltyProgram extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'loyalty_programs';
    protected $fillable = ['id', 'tenant_id', 'customer_name', 'customer_phone', 'customer_email', 'points', 'total_spent'];
    protected $casts = ['points' => 'integer', 'total_spent' => 'float'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
