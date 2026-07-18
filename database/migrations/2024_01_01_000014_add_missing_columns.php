<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Add approval workflow columns to indirect_costs
        if (!Schema::hasColumn('indirect_costs', 'status')) {
            Schema::table('indirect_costs', function (Blueprint $table) {
                $table->string('status')->default('pending')->after('is_active'); // pending, approved, rejected
                $table->string('rejected_reason')->nullable()->after('status');
            });
        }

        // Add total_visits and last_visit_at to loyalty_programs (used by LoyaltyController)
        if (!Schema::hasColumn('loyalty_programs', 'total_visits')) {
            Schema::table('loyalty_programs', function (Blueprint $table) {
                $table->integer('total_visits')->default(0)->after('total_spent');
                $table->timestamp('last_visit_at')->nullable()->after('total_visits');
            });
        }

        // Add soft deletes to loyalty_programs (for archive feature)
        // Already handled by tenant cascade, but add deleted_at for completeness
        if (!Schema::hasColumn('loyalty_programs', 'deleted_at')) {
            Schema::table('loyalty_programs', function (Blueprint $table) {
                $table->softDeletes();
            });
        }
    }

    public function down(): void
    {
        Schema::table('indirect_costs', function (Blueprint $table) {
            $table->dropColumn(['status', 'rejected_reason']);
        });
        Schema::table('loyalty_programs', function (Blueprint $table) {
            $table->dropColumn(['total_visits', 'last_visit_at']);
        });
    }
};
