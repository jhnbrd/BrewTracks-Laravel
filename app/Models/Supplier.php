<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Supplier extends Model {
    use SoftDeletes;
    protected $keyType = 'string'; public $incrementing = false;
    protected $fillable = ['id', 'tenant_id', 'name', 'contact_person', 'email', 'phone', 'address', 'is_active'];
    protected $casts = ['is_active' => 'boolean'];
    protected static function boot(): void { parent::boot(); static::creating(fn($m) => $m->id = $m->id ?: Str::uuid()->toString()); }
}
