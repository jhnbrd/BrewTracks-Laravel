<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('ingredients', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id')->index();
            $table->string('name');
            $table->decimal('quantity', 12, 3)->default(0);
            $table->decimal('reorder_level', 12, 3)->default(0);
            $table->string('unit')->default('pcs'); // kg, g, ml, L, pcs
            $table->decimal('cost_per_unit', 10, 4)->default(0);
            $table->string('category')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
        });

        Schema::create('ingredient_batches', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id')->index();
            $table->uuid('ingredient_id');
            $table->decimal('quantity', 12, 3);
            $table->decimal('cost_per_unit', 10, 4)->default(0);
            $table->date('expiry_date')->nullable();
            $table->string('batch_code')->nullable();
            $table->string('supplier')->nullable();
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->onDelete('cascade');
            $table->foreign('ingredient_id')->references('id')->on('ingredients')->onDelete('cascade');
        });

        Schema::create('stock_adjustments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id')->index();
            $table->uuid('ingredient_id');
            $table->decimal('quantity', 12, 3);
            $table->string('reason')->nullable();
            $table->uuid('user_id')->nullable();
            $table->timestamps();
        });

        Schema::create('indirect_costs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('tenant_id')->index();
            $table->string('name');
            $table->decimal('amount', 10, 2)->default(0);
            $table->string('type')->default('monthly'); // fixed, monthly, per_unit
            $table->string('category')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('indirect_costs');
        Schema::dropIfExists('stock_adjustments');
        Schema::dropIfExists('ingredient_batches');
        Schema::dropIfExists('ingredients');
    }
};
