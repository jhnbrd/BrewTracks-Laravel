CREATE TABLE IF NOT EXISTS "migrations"(
  "id" integer primary key autoincrement not null,
  "migration" varchar not null,
  "batch" integer not null
);
CREATE TABLE IF NOT EXISTS "tenants"(
  "id" varchar not null,
  "name" varchar not null,
  "slug" varchar not null,
  "owner_email" varchar not null,
  "plan" varchar not null default 'starter',
  "is_active" tinyint(1) not null default '1',
  "logo_url" varchar,
  "address" varchar,
  "phone" varchar,
  "settings" text,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  primary key("id")
);
CREATE UNIQUE INDEX "tenants_slug_unique" on "tenants"("slug");
CREATE TABLE IF NOT EXISTS "users"(
  "id" varchar not null,
  "tenant_id" varchar,
  "full_name" varchar not null,
  "username" varchar not null,
  "email" varchar not null,
  "password" varchar not null,
  "role_name" varchar not null default 'barista',
  "pin" varchar,
  "avatar_url" varchar,
  "is_active" tinyint(1) not null default '1',
  "is_superadmin" tinyint(1) not null default '0',
  "must_change_password" tinyint(1) not null default '0',
  "failed_login_attempts" integer not null default '0',
  "locked_until" datetime,
  "email_verified_at" datetime,
  "remember_token" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "users_tenant_id_index" on "users"("tenant_id");
CREATE UNIQUE INDEX "users_username_unique" on "users"("username");
CREATE UNIQUE INDEX "users_email_unique" on "users"("email");
CREATE TABLE IF NOT EXISTS "product_categories"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "name" varchar not null,
  "description" varchar,
  "color" varchar,
  "sort_order" integer not null default '0',
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "product_categories_tenant_id_index" on "product_categories"(
  "tenant_id"
);
CREATE TABLE IF NOT EXISTS "products"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "category_id" varchar,
  "name" varchar not null,
  "description" text,
  "price" numeric not null default '0',
  "cost" numeric not null default '0',
  "image_url" varchar,
  "sku" varchar,
  "is_available" tinyint(1) not null default '1',
  "is_archived" tinyint(1) not null default '0',
  "sort_order" integer not null default '0',
  "options" text,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  foreign key("category_id") references "product_categories"("id") on delete set null,
  primary key("id")
);
CREATE INDEX "products_tenant_id_index" on "products"("tenant_id");
CREATE TABLE IF NOT EXISTS "ingredients"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "name" varchar not null,
  "quantity" numeric not null default '0',
  "reorder_level" numeric not null default '0',
  "unit" varchar not null default 'pcs',
  "cost_per_unit" numeric not null default '0',
  "category" varchar,
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "ingredients_tenant_id_index" on "ingredients"("tenant_id");
CREATE TABLE IF NOT EXISTS "ingredient_batches"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "ingredient_id" varchar not null,
  "quantity" numeric not null,
  "cost_per_unit" numeric not null default '0',
  "expiry_date" date,
  "batch_code" varchar,
  "supplier" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  foreign key("ingredient_id") references "ingredients"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "ingredient_batches_tenant_id_index" on "ingredient_batches"(
  "tenant_id"
);
CREATE TABLE IF NOT EXISTS "stock_adjustments"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "ingredient_id" varchar not null,
  "quantity" numeric not null,
  "reason" varchar,
  "user_id" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE INDEX "stock_adjustments_tenant_id_index" on "stock_adjustments"(
  "tenant_id"
);
CREATE TABLE IF NOT EXISTS "indirect_costs"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "name" varchar not null,
  "amount" numeric not null default '0',
  "type" varchar not null default 'monthly',
  "category" varchar,
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  "status" varchar not null default 'pending',
  "rejected_reason" varchar,
  primary key("id")
);
CREATE INDEX "indirect_costs_tenant_id_index" on "indirect_costs"("tenant_id");
CREATE TABLE IF NOT EXISTS "orders"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "order_number" varchar,
  "status" varchar not null default 'completed',
  "subtotal" numeric not null default '0',
  "discount_amount" numeric not null default '0',
  "tax_amount" numeric not null default '0',
  "total" numeric not null default '0',
  "payment_method" varchar not null default 'cash',
  "amount_tendered" numeric,
  "change_amount" numeric,
  "customer_name" varchar,
  "table_number" varchar,
  "notes" text,
  "void_reason" varchar,
  "processed_by" varchar,
  "voided_by" varchar,
  "void_approved_by" varchar,
  "voided_at" datetime,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "orders_tenant_id_index" on "orders"("tenant_id");
CREATE TABLE IF NOT EXISTS "order_items"(
  "id" varchar not null,
  "order_id" varchar not null,
  "product_id" varchar,
  "product_name" varchar not null,
  "unit_price" numeric not null,
  "quantity" integer not null default '1',
  "discount_amount" numeric not null default '0',
  "total" numeric not null,
  "options" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("order_id") references "orders"("id") on delete cascade,
  primary key("id")
);
CREATE TABLE IF NOT EXISTS "employees"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "user_id" varchar,
  "full_name" varchar not null,
  "employee_code" varchar not null,
  "position" varchar not null,
  "department" varchar,
  "employment_type" varchar not null default 'full_time',
  "base_salary" numeric not null default '0',
  "hourly_rate" numeric not null default '0',
  "pin" varchar,
  "is_active" tinyint(1) not null default '1',
  "hired_at" date,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "employees_tenant_id_index" on "employees"("tenant_id");
CREATE UNIQUE INDEX "employees_user_id_unique" on "employees"("user_id");
CREATE UNIQUE INDEX "employees_employee_code_unique" on "employees"(
  "employee_code"
);
CREATE TABLE IF NOT EXISTS "employee_payroll_settings"(
  "id" varchar not null,
  "employee_id" varchar not null,
  "sss_contribution" numeric not null default '0',
  "philhealth_contribution" numeric not null default '0',
  "pagibig_contribution" numeric not null default '0',
  "income_tax" numeric not null default '0',
  "overtime_rate_multiplier" numeric not null default '1.25',
  "holiday_rate_multiplier" numeric not null default '2',
  "allowances" text,
  "deductions" text,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("employee_id") references "employees"("id") on delete cascade,
  primary key("id")
);
CREATE UNIQUE INDEX "employee_payroll_settings_employee_id_unique" on "employee_payroll_settings"(
  "employee_id"
);
CREATE TABLE IF NOT EXISTS "payroll_runs"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "period_start" date not null,
  "period_end" date not null,
  "status" varchar not null default 'draft',
  "total_gross" numeric not null default '0',
  "total_deductions" numeric not null default '0',
  "total_net" numeric not null default '0',
  "created_by" varchar,
  "approved_by" varchar,
  "approved_at" datetime,
  "released_at" datetime,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("tenant_id") references "tenants"("id") on delete cascade,
  primary key("id")
);
CREATE INDEX "payroll_runs_tenant_id_index" on "payroll_runs"("tenant_id");
CREATE TABLE IF NOT EXISTS "payroll_run_employees"(
  "id" varchar not null,
  "payroll_run_id" varchar not null,
  "employee_id" varchar not null,
  "days_worked" integer not null default '0',
  "hours_worked" numeric not null default '0',
  "overtime_hours" numeric not null default '0',
  "gross_pay" numeric not null default '0',
  "sss_deduction" numeric not null default '0',
  "philhealth_deduction" numeric not null default '0',
  "pagibig_deduction" numeric not null default '0',
  "income_tax_deduction" numeric not null default '0',
  "other_deductions" numeric not null default '0',
  "net_pay" numeric not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("payroll_run_id") references "payroll_runs"("id") on delete cascade,
  foreign key("employee_id") references "employees"("id") on delete cascade,
  primary key("id")
);
CREATE TABLE IF NOT EXISTS "suppliers"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "name" varchar not null,
  "contact_person" varchar,
  "email" varchar,
  "phone" varchar,
  "address" varchar,
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  primary key("id")
);
CREATE INDEX "suppliers_tenant_id_index" on "suppliers"("tenant_id");
CREATE TABLE IF NOT EXISTS "purchase_orders"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "supplier_id" varchar,
  "po_number" varchar,
  "status" varchar not null default 'pending',
  "total_amount" numeric not null default '0',
  "expected_delivery" date,
  "received_at" date,
  "notes" text,
  "created_by" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  primary key("id")
);
CREATE INDEX "purchase_orders_tenant_id_index" on "purchase_orders"(
  "tenant_id"
);
CREATE TABLE IF NOT EXISTS "purchase_order_items"(
  "id" varchar not null,
  "purchase_order_id" varchar not null,
  "ingredient_id" varchar,
  "item_name" varchar not null,
  "quantity" numeric not null,
  "unit" varchar not null default 'pcs',
  "unit_price" numeric not null,
  "total" numeric not null,
  "created_at" datetime,
  "updated_at" datetime,
  foreign key("purchase_order_id") references "purchase_orders"("id") on delete cascade,
  primary key("id")
);
CREATE TABLE IF NOT EXISTS "ledger_entries"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "type" varchar not null,
  "category" varchar,
  "amount" numeric not null,
  "description" varchar not null,
  "reference_number" varchar,
  "status" varchar not null default 'pending',
  "void_reason" text,
  "created_by" varchar,
  "verified_by" varchar,
  "voided_by" varchar,
  "entry_date" datetime not null default CURRENT_TIMESTAMP,
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  primary key("id")
);
CREATE INDEX "ledger_entries_tenant_id_index" on "ledger_entries"("tenant_id");
CREATE TABLE IF NOT EXISTS "shifts"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "employee_id" varchar not null,
  "clock_in_at" datetime,
  "clock_out_at" datetime,
  "hours_worked" numeric,
  "status" varchar not null default 'active',
  "notes" text,
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE INDEX "shifts_tenant_id_index" on "shifts"("tenant_id");
CREATE TABLE IF NOT EXISTS "roster"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "employee_id" varchar not null,
  "day_of_week" integer not null,
  "start_time" time not null,
  "end_time" time not null,
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE INDEX "roster_tenant_id_index" on "roster"("tenant_id");
CREATE TABLE IF NOT EXISTS "audit_logs"(
  "id" varchar not null,
  "tenant_id" varchar,
  "action" varchar not null,
  "module" varchar,
  "target_type" varchar,
  "target_id" varchar,
  "old_data" text,
  "new_data" text,
  "user_id" varchar,
  "user_name" varchar,
  "ip_address" varchar,
  "user_agent" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE INDEX "audit_logs_tenant_id_index" on "audit_logs"("tenant_id");
CREATE TABLE IF NOT EXISTS "branches"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "name" varchar not null,
  "address" varchar,
  "phone" varchar,
  "manager" varchar,
  "is_active" tinyint(1) not null default '1',
  "created_at" datetime,
  "updated_at" datetime,
  "deleted_at" datetime,
  primary key("id")
);
CREATE INDEX "branches_tenant_id_index" on "branches"("tenant_id");
CREATE TABLE IF NOT EXISTS "discounts"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "name" varchar not null,
  "type" varchar not null default 'percentage',
  "value" numeric not null,
  "code" varchar,
  "is_active" tinyint(1) not null default '1',
  "valid_from" date,
  "valid_until" date,
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE INDEX "discounts_tenant_id_index" on "discounts"("tenant_id");
CREATE TABLE IF NOT EXISTS "loyalty_programs"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "customer_name" varchar not null,
  "customer_phone" varchar,
  "customer_email" varchar,
  "points" integer not null default '0',
  "total_spent" numeric not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  "total_visits" integer not null default '0',
  "last_visit_at" datetime,
  "deleted_at" datetime,
  primary key("id")
);
CREATE INDEX "loyalty_programs_tenant_id_index" on "loyalty_programs"(
  "tenant_id"
);
CREATE TABLE IF NOT EXISTS "billing_plans"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "plan_name" varchar not null default 'starter',
  "amount" numeric not null default '0',
  "billing_cycle" varchar not null default 'monthly',
  "status" varchar not null default 'active',
  "next_billing_date" datetime,
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE UNIQUE INDEX "billing_plans_tenant_id_unique" on "billing_plans"(
  "tenant_id"
);
CREATE TABLE IF NOT EXISTS "settings"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "key" varchar not null,
  "value" text,
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE UNIQUE INDEX "settings_tenant_id_key_unique" on "settings"(
  "tenant_id",
  "key"
);
CREATE INDEX "settings_tenant_id_index" on "settings"("tenant_id");
CREATE TABLE IF NOT EXISTS "cafe_pages"(
  "id" varchar not null,
  "tenant_id" varchar not null,
  "title" varchar,
  "description" text,
  "banner_url" varchar,
  "logo_url" varchar,
  "theme" text,
  "is_published" tinyint(1) not null default '0',
  "created_at" datetime,
  "updated_at" datetime,
  primary key("id")
);
CREATE UNIQUE INDEX "cafe_pages_tenant_id_unique" on "cafe_pages"("tenant_id");
CREATE TABLE IF NOT EXISTS "password_reset_tokens"(
  "email" varchar not null,
  "token" varchar not null,
  "created_at" datetime,
  primary key("email")
);
CREATE TABLE IF NOT EXISTS "sessions"(
  "id" varchar not null,
  "user_id" integer,
  "ip_address" varchar,
  "user_agent" text,
  "payload" text not null,
  "last_activity" integer not null,
  primary key("id")
);
CREATE INDEX "sessions_user_id_index" on "sessions"("user_id");
CREATE INDEX "sessions_last_activity_index" on "sessions"("last_activity");
CREATE TABLE IF NOT EXISTS "personal_access_tokens"(
  "id" integer primary key autoincrement not null,
  "tokenable_type" varchar not null,
  "tokenable_id" integer not null,
  "name" text not null,
  "token" varchar not null,
  "abilities" text,
  "last_used_at" datetime,
  "expires_at" datetime,
  "created_at" datetime,
  "updated_at" datetime
);
CREATE INDEX "personal_access_tokens_tokenable_type_tokenable_id_index" on "personal_access_tokens"(
  "tokenable_type",
  "tokenable_id"
);
CREATE UNIQUE INDEX "personal_access_tokens_token_unique" on "personal_access_tokens"(
  "token"
);
CREATE INDEX "personal_access_tokens_expires_at_index" on "personal_access_tokens"(
  "expires_at"
);

INSERT INTO migrations VALUES(1,'2024_01_01_000001_create_tenants_table',1);
INSERT INTO migrations VALUES(2,'2024_01_01_000002_create_users_table_extended',1);
INSERT INTO migrations VALUES(3,'2024_01_01_000003_create_product_categories_table',1);
INSERT INTO migrations VALUES(4,'2024_01_01_000004_create_products_table',1);
INSERT INTO migrations VALUES(5,'2024_01_01_000005_create_inventory_tables',1);
INSERT INTO migrations VALUES(6,'2024_01_01_000006_create_orders_tables',1);
INSERT INTO migrations VALUES(7,'2024_01_01_000007_create_employees_table',1);
INSERT INTO migrations VALUES(8,'2024_01_01_000008_create_payroll_tables',1);
INSERT INTO migrations VALUES(9,'2024_01_01_000009_create_procurement_tables',1);
INSERT INTO migrations VALUES(10,'2024_01_01_000010_create_ledger_table',1);
INSERT INTO migrations VALUES(11,'2024_01_01_000011_create_shifts_table',1);
INSERT INTO migrations VALUES(12,'2024_01_01_000012_create_audit_logs_table',1);
INSERT INTO migrations VALUES(13,'2024_01_01_000013_create_remaining_tables',1);
INSERT INTO migrations VALUES(14,'2024_01_01_000014_add_missing_columns',1);
INSERT INTO migrations VALUES(15,'2026_07_28_010931_create_sessions_table',1);
INSERT INTO migrations VALUES(16,'2026_07_28_081501_create_personal_access_tokens_table',1);
