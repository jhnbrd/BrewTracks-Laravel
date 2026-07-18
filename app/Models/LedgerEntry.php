<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class LedgerEntry extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'ledger_entries';
    protected $fillable = ['id', 'tenant_id', 'type', 'category', 'amount', 'description', 'reference_number', 'status', 'void_reason', 'created_by', 'verified_by', 'voided_by', 'entry_date'];
    protected $casts = ['amount' => 'float', 'entry_date' => 'datetime'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
