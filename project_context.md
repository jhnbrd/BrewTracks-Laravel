# BrewTracks - Project Context

## Overview
BrewTracks is a multi-tenant Software as a Service (SaaS) platform designed for cafe and bar management. It provides a comprehensive suite of tools for Point of Sale (POS), Inventory Management, Payroll, Financial Ledgers, and Business Analytics. The system enforces strict data isolation between tenants (cafes) while providing a unified Super Admin interface for SaaS management.

## Tech Stack
*   **Frontend:** React 18 (built with Vite), Tailwind CSS v3, React Router DOM, Axios, Zustand (for state management).
*   **Backend:** Laravel 11 (PHP 8.2+).
*   **Database:** SQLite (development), designed for PostgreSQL/MySQL in production.
*   **Authentication:** Laravel Sanctum (API Token-based authentication).

## Architecture & System Design
BrewTracks uses a decoupled SPA-API architecture.
*   **Frontend SPA:** Hosted statically or served via Vite. Communicates with the backend exclusively via RESTful JSON APIs.
*   **Backend API:** All endpoints are prefixed with `/api`. It acts purely as a data and business logic provider.
*   **Multi-Tenancy:** Achieved using a shared-database approach. Every tenant-specific table includes a `tenant_id` foreign key. Laravel Global Scopes are used to automatically filter queries by the authenticated user's `tenant_id`.

## Authentication Flow
The system utilizes a unified `/login` page on the frontend that seamlessly handles two types of users:
1.  **Tenant Users (e.g., Cashiers, Managers, Cafe Owners):** Looked up via `/api/auth/lookup`. If found, authentication is processed via `/api/auth/login`.
2.  **Super Admin (SaaS Owner):** If the tenant lookup returns 404, the frontend automatically falls back to `/api/superadmin/lookup`. If found, authentication proceeds via `/api/superadmin/login`.

All successful logins return a Sanctum Bearer Token, which the frontend stores in memory and attaches to subsequent Axios requests.

## Role-Based Access Control (RBAC)
The system defines 6 distinct roles. Access is controlled via Laravel Middleware at the API boundary and React Router guards on the frontend.
1.  **Super Admin:** SaaS management; no access to tenant operational data.
2.  **Tenant Owner:** Full access to their specific cafe's data.
3.  **Manager:** Oversees operations, inventory, and shift approvals.
4.  **Barista / Cashier:** Access restricted primarily to POS and basic order processing.
5.  **Inventory Manager:** Manages procurement, batches, and supplier relations.
6.  **HR / Accountant:** Processes payroll and views financial ledgers.

## Core Database Models
*   `Tenant`: Represents a business/cafe.
*   `User`: Represents an account (associated with a specific role and `tenant_id`, unless Super Admin).
*   `Employee`: Contains PII and salary data linked to a User.
*   `Product` & `ProductCategory`: Menu items for the POS.
*   `Order` & `OrderItem`: POS transactions.
*   `InventoryBatch` & `PurchaseOrder`: Stock and procurement tracking.
*   `LedgerJournal`: The immutable core financial record of all tenant transactions.
*   `PayrollRun` & `Shift`: Employee compensation tracking.

*Note: Critical models utilize Laravel's `SoftDeletes` to prevent accidental/malicious data loss and maintain historical referential integrity.*

## Security & Best Practices
*   **Data Isolation:** Never bypass the global tenant scope for tenant-specific data operations.
*   **Input Validation:** Always use Laravel FormRequests or `->validate()` in controllers.
*   **SQL Injection:** Strictly use Eloquent ORM or Query Builder; never use raw string concatenation in queries.
*   **XSS Protection:** React handles escaping by default. If using `dangerouslySetInnerHTML`, sanitize with DOMPurify.
*   **Error Handling:** In production (`APP_DEBUG=false`), the API returns generic 500 errors to avoid leaking stack traces.

## Known Gotchas
*   Laravel 11 does not publish API routes or Sanctum migrations by default. If creating a new environment, ensure `php artisan install:api` and `php artisan migrate` are run.
*   Ensure that any query targeting the `SuperAdmin` account explicitly ignores tenant scopes or specifically queries `where('is_superadmin', true)`.

---
*This context file was generated to assist AI coding assistants and new developers in understanding the structural and architectural guidelines of the BrewTracks repository.*
