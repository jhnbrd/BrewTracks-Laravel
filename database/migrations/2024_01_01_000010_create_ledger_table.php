<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ledger_entries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id')->index();
            $table->string('type'); // income, expense, adjustment
            $table->string('category')->nullable();
            $table->decimal('amount', 12, 2);
            $table->string('description');
            $table->string('reference_number')->nullable();
            $table->string('status')->default('pending'); // pending, verified, voided
            $table->text('void_reason')->nullable();
            $table->uuid('created_by')->nullable();
            $table->uuid('verified_by')->nullable();
            $table->uuid('voided_by')->nullable();
            $table->timestamp('entry_date')->useCurrent();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ledger_entries');
    }
};
