<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class AuditLog extends Model {
    protected $keyType = 'string'; public $incrementing = false;
    protected $table = 'audit_logs';
    protected $fillable = ['id', 'tenant_id', 'action', 'module', 'target_type', 'target_id', 'old_data', 'new_data', 'user_id', 'user_name', 'ip_address', 'user_agent'];
    protected $casts = ['old_data' => 'array', 'new_data' => 'array'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
