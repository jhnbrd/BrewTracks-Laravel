<?php

namespace Database\Seeders;

use App\Models\Tenant;
use App\Models\User;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\Ingredient;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // SuperAdmin
        User::create([
            'full_name'    => 'Jhianne Jose Berida',
            'username'     => 'superadmin',
            'email'        => 'jhiannejoseberida@gmail.com',
            'password'     => Hash::make('Admin@1234'),
            'role_name'    => 'system_admin',
            'is_superadmin' => true,
            'is_active'    => true,
        ]);

        // Demo tenant
        $tenant = Tenant::create([
            'name'        => 'JhnBrd Cafe',
            'slug'        => 'jhnbrd',
            'owner_email' => 'admin123@jhnbrd.com',
            'plan'        => 'starter',
            'is_active'   => true,
        ]);

        $tid = $tenant->id;

        // Tenant users (all 6 roles)
        $users = [
            ['username' => 'admin', 'email' => 'admin123@jhnbrd.com', 'full_name' => 'Admin User', 'role_name' => 'tenant_owner'],
            ['username' => 'manager', 'email' => 'manager@jhnbrd.com', 'full_name' => 'Marco Dela Cruz', 'role_name' => 'manager'],
            ['username' => 'cashier', 'email' => 'cashier123@jhnbrd.com', 'full_name' => 'Cashier User', 'role_name' => 'barista'],
            ['username' => 'inventory', 'email' => 'inv@jhnbrd.com', 'full_name' => 'Jerome Santos', 'role_name' => 'inventory_manager'],
            ['username' => 'hr', 'email' => 'hr@jhnbrd.com', 'full_name' => 'Maria Garcia', 'role_name' => 'hr_accountant'],
        ];

        foreach ($users as $u) {
            User::create([
                'tenant_id'  => $tid,
                'full_name'  => $u['full_name'],
                'username'   => $u['username'],
                'email'      => $u['email'],
                'password'   => Hash::make('Demo@1234'),
                'role_name'  => $u['role_name'],
                'is_active'  => true,
            ]);
        }

        // Product categories
        $categories = [
            ['name' => 'Hot Beverages', 'color' => '#E07B39'],
            ['name' => 'Cold Beverages', 'color' => '#3B82F6'],
            ['name' => 'Pastries & Snacks', 'color' => '#F59E0B'],
            ['name' => 'Season Specials', 'color' => '#8B5CF6'],
        ];
        $catIds = [];
        foreach ($categories as $c) {
            $cat = ProductCategory::create(['tenant_id' => $tid, 'name' => $c['name'], 'color' => $c['color'], 'is_active' => true]);
            $catIds[$c['name']] = $cat->id;
        }

        // Sample products
        $products = [
            ['name' => 'Americano', 'price' => 120, 'cost' => 40, 'category' => 'Hot Beverages'],
            ['name' => 'Cappuccino', 'price' => 150, 'cost' => 55, 'category' => 'Hot Beverages'],
            ['name' => 'Latte', 'price' => 160, 'cost' => 60, 'category' => 'Hot Beverages'],
            ['name' => 'Cold Brew', 'price' => 180, 'cost' => 70, 'category' => 'Cold Beverages'],
            ['name' => 'Iced Mocha', 'price' => 190, 'cost' => 75, 'category' => 'Cold Beverages'],
            ['name' => 'Matcha Latte', 'price' => 170, 'cost' => 65, 'category' => 'Cold Beverages'],
            ['name' => 'Croissant', 'price' => 80, 'cost' => 30, 'category' => 'Pastries & Snacks'],
            ['name' => 'Chocolate Muffin', 'price' => 90, 'cost' => 35, 'category' => 'Pastries & Snacks'],
        ];

        foreach ($products as $p) {
            Product::create(['tenant_id' => $tid, 'category_id' => $catIds[$p['category']], 'name' => $p['name'], 'price' => $p['price'], 'cost' => $p['cost'], 'is_available' => true]);
        }

        // Sample ingredients
        $ingredients = [
            ['name' => 'Espresso Beans (1kg)', 'quantity' => 5.0, 'unit' => 'kg', 'reorder_level' => 1.0, 'cost_per_unit' => 450],
            ['name' => 'Fresh Milk (1L)', 'quantity' => 20.0, 'unit' => 'L', 'reorder_level' => 5.0, 'cost_per_unit' => 80],
            ['name' => 'Matcha Powder (100g)', 'quantity' => 3.0, 'unit' => 'kg', 'reorder_level' => 0.5, 'cost_per_unit' => 350],
            ['name' => 'Sugar', 'quantity' => 10.0, 'unit' => 'kg', 'reorder_level' => 2.0, 'cost_per_unit' => 55],
        ];

        foreach ($ingredients as $i) {
            Ingredient::create(['tenant_id' => $tid, ...$i]);
        }
    }
}
