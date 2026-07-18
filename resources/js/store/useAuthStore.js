// ─── Auth Store V2 ────────────────────────────────────────────────────────
// 6-role RBAC system with granular module access matrix.
// Connected version: login/logout wire to real API via apiClient.

import { create } from "zustand";
import axios from "axios";
import {
	setToken,
	clearToken,
	setTenantId,
	getTenantId,
} from "../lib/apiClient";

// Tenant ID is now dynamic via apiClient (sessionStorage-backed)

/** Map API roleName → SYSTEM_ROLES key */
const _mapRoleName = (roleName) => {
	const r = (roleName || "").toLowerCase();
	if (
		r === "system_admin" ||
		r.includes("superadmin") ||
		r.includes("system admin")
	)
		return "superadmin";
	if (r.includes("owner")) return "tenant_owner";
	if (r.includes("inventory")) return "inventory_manager";
	if (r.includes("hr") || r.includes("accountant")) return "hr_accountant";
	if (r.includes("manager")) return "manager";
	if (r.includes("cashier") || r.includes("barista")) return "barista";
	return "tenant_owner";
};

export const SYSTEM_ROLES = {
	SUPERADMIN: "superadmin",
	TENANT_OWNER: "tenant_owner",
	MANAGER: "manager",
	BARISTA: "barista",
	INVENTORY_MANAGER: "inventory_manager",
	HR_ACCOUNTANT: "hr_accountant",
};

/** Module access matrix — what each role can see/access
 *  v5.0 changes: removed loyalty, added orders + finance modules */
export const ROLE_MODULE_ACCESS = {
	[SYSTEM_ROLES.SUPERADMIN]: {
		dashboard: false,
		pos: false,
		products: false,
		inventory: false,
		procurement: false,
		payroll: false,
		billing: false,
		users: false,
		reports: false,
		settings: false,
		branches: false,
		schedule: false,
		orders: false,
		finance: false,
		audit: false,
		database: false,
		superadmin: true,
		approvals: false,
		onboarding: true,
		orderScope: "all",
		label: "SuperAdmin",
		description: "SaaS system owner — full platform control",
		color: "badge-purple",
	},
	[SYSTEM_ROLES.TENANT_OWNER]: {
		dashboard: true,
		pos: true,
		products: true,
		inventory: true,
		procurement: true,
		payroll: true,
		billing: true,
		users: true,
		reports: true,
		settings: true,
		branches: true,
		schedule: true,
		orders: true,
		finance: true,
		audit: true,
		database: true,
		loyalty: true,
		superadmin: false,
		approvals: true,
		archive: true,
		employees: true,
		help: true,
		onboarding: false,
		orderScope: "all",
		label: "Cafe Owner",
		description: "Full access to all tenant modules",
		color: "badge-primary",
	},
	[SYSTEM_ROLES.MANAGER]: {
		dashboard: true,
		pos: true,
		products: true,
		inventory: true,
		procurement: true,
		payroll: false,
		billing: false,
		users: false,
		reports: true,
		settings: false,
		branches: false,
		schedule: true,
		orders: true,
		finance: true,
		audit: false,
		database: false,
		loyalty: true,
		superadmin: false,
		approvals: true,
		archive: true,
		employees: true,
		help: true,
		onboarding: false,
		orderScope: "month",
		label: "Manager",
		description: "Shop operations — can void, view reports, manage POS",
		color: "badge-info",
	},
	[SYSTEM_ROLES.BARISTA]: {
		dashboard: true,
		pos: true,
		products: false,
		inventory: false,
		procurement: false,
		payroll: false,
		billing: false,
		users: false,
		reports: false,
		settings: false,
		branches: false,
		schedule: true,
		orders: true,
		finance: false,
		audit: false,
		database: false,
		loyalty: true,
		superadmin: false,
		approvals: false,
		archive: false,
		employees: false,
		help: true,
		onboarding: false,
		orderScope: "day",
		label: "Barista / Cashier",
		description: "POS, clock in/out, order view (today only)",
		color: "badge-success",
	},
	[SYSTEM_ROLES.INVENTORY_MANAGER]: {
		dashboard: true,
		pos: false,
		products: true,
		inventory: true,
		procurement: true,
		payroll: false,
		billing: false,
		users: false,
		reports: true,
		settings: false,
		branches: false,
		schedule: false,
		orders: false,
		finance: false,
		audit: false,
		database: false,
		superadmin: false,
		approvals: false,
		archive: false,
		employees: false,
		help: true,
		onboarding: false,
		orderScope: "week",
		label: "Inventory Manager",
		description: "Stock, procurement, wastage, reorder automation",
		color: "badge-warning",
	},
	[SYSTEM_ROLES.HR_ACCOUNTANT]: {
		dashboard: true,
		pos: false,
		products: false,
		inventory: false,
		procurement: false,
		payroll: true,
		billing: true,
		users: true,
		reports: true,
		settings: false,
		branches: false,
		schedule: true,
		orders: false,
		finance: true,
		audit: true,
		database: false,
		superadmin: false,
		approvals: false,
		archive: false,
		employees: true,
		help: true,
		onboarding: false,
		orderScope: "all",
		label: "HR / Accountant",
		description: "Payroll, timekeeping, financial reports, accounts",
		color: "badge-default",
	},
};

/** Granular permission keys per role */
export const PERMISSIONS = {
	VIEW_REPORTS: { label: "View Reports", module: "Reports" },
	EXPORT_REPORTS: { label: "Export Reports", module: "Reports" },
	PROCESS_SALE: { label: "Process Sale (POS)", module: "POS" },
	VOID_ORDER: { label: "Void / Refund Order", module: "POS" },
	APPLY_DISCOUNT: { label: "Apply Discounts", module: "POS" },
	VIEW_INVENTORY: { label: "View Inventory", module: "Inventory" },
	EDIT_INVENTORY: { label: "Edit Inventory", module: "Inventory" },
	LOG_WASTAGE: { label: "Log Wastage", module: "Inventory" },
	CREATE_PO: { label: "Create Purchase Order", module: "Procurement" },
	RECEIVE_GOODS: { label: "Receive Goods", module: "Procurement" },
	VIEW_PAYROLL: { label: "View Payroll", module: "Payroll" },
	PROCESS_PAYROLL: { label: "Process Payroll", module: "Payroll" },
	MANAGE_USERS: { label: "Manage Users", module: "Users" },
	ASSIGN_ROLES: { label: "Assign Roles", module: "Users" },
	VIEW_AUDIT_LOGS: { label: "View Audit Logs", module: "Audit" },
	VIEW_SECURITY_LOGS: { label: "View Security Logs", module: "Audit" },
	MANAGE_PRODUCTS: { label: "Manage Products", module: "Products" },
	MANAGE_CATEGORIES: { label: "Manage Categories", module: "Products" },
	MANAGE_SCHEDULE: { label: "Manage Schedule", module: "Shift" },
	CLOCK_IN_OUT: { label: "Clock In/Out", module: "Shift" },
};

const MOCK_USERS = {
	[SYSTEM_ROLES.SUPERADMIN]: {
		id: "usr-sa",
		name: "Jhianne Jose Berida",
		email: "jhiannejoseberida@gmail.com",
		avatar: null,
	},
	[SYSTEM_ROLES.TENANT_OWNER]: {
		id: "usr-001",
		name: "Admin User",
		email: "admin123@jhnbrd.com",
		avatar: null,
	},
	[SYSTEM_ROLES.MANAGER]: {
		id: "usr-002",
		name: "Marco Dela Cruz",
		email: "manager@jhnbrd.com",
		avatar: null,
	},
	[SYSTEM_ROLES.BARISTA]: {
		id: "usr-003",
		name: "Cashier User",
		email: "cashier123@jhnbrd.com",
		avatar: null,
	},
	[SYSTEM_ROLES.INVENTORY_MANAGER]: {
		id: "usr-005",
		name: "Jerome Santos",
		email: "inv@jhnbrd.com",
		avatar: null,
	},
	[SYSTEM_ROLES.HR_ACCOUNTANT]: {
		id: "usr-006",
		name: "Maria Garcia",
		email: "hr@jhnbrd.com",
		avatar: null,
	},
};

// Credential map — DEPRECATED. Demo credentials must NOT be hardcoded in source.
// Instead, provide them via VITE_DEMO_CREDENTIALS env var or separate secure config.
export const CREDENTIAL_MAP = [];

export const useAuthStore = create((set, get) => ({
	isAuthenticated: false,
	isDemoMode: false,
	mustChangePassword: false,
	/** true once initAuth() resolves (pass or fail) — prevents premature route redirects */
	authReady: false,
	_initInProgress: false,
	currentRole: SYSTEM_ROLES.TENANT_OWNER,
	user: null,

	/**
	 * Silent refresh on page load. Reads the HTTP-only refresh_token cookie
	 * and rehydrates the session without a login page redirect.
	 * Handles both tenant and superadmin sessions.
	 */
	initAuth: async () => {
		if (get().isAuthenticated || get().authReady || get()._initInProgress) {
			set({ authReady: true });
			return;
		}

		// Onboarding is a public flow; avoid auth refresh noise while signing up.
		const path = (globalThis.window?.location?.pathname ?? "").toLowerCase();
		if (path.startsWith("/onboarding")) {
			set({ authReady: true, isAuthenticated: false });
			return;
		}

		set({ _initInProgress: true });
		const refreshConfig = { withCredentials: true, timeout: 10_000 };
		try {
			// Try tenant refresh first (includes X-Tenant-ID)
			const { data } = await axios.post(
				"/api/auth/refresh",
				{},
				{ ...refreshConfig, headers: { "X-Tenant-ID": getTenantId() } },
			);
			setToken(data.accessToken);
			const role = _mapRoleName(data.user?.roleName);
			set({
				isAuthenticated: true,
				authReady: true,
				isDemoMode: false,
				currentRole: role,
				user: {
					id: data.user?.userId,
					name: data.user?.fullName,
					email: data.user?.email,
					avatar: data.user?.avatarUrl ?? null,
					roleName: data.user?.roleName,
				},
			});
		} catch (err) {
			// Try superadmin refresh (no X-Tenant-ID required)
			try {
				const { data } = await axios.post(
					"/api/superadmin/refresh",
					{},
					refreshConfig,
				);
				setToken(data.accessToken);
				const role = _mapRoleName(data.user?.roleName);
				set({
					isAuthenticated: true,
					authReady: true,
					isDemoMode: false,
					currentRole: role,
					user: {
						id: data.user?.userId,
						name: data.user?.fullName,
						email: data.user?.email,
						avatar: data.user?.avatarUrl ?? null,
						roleName: data.user?.roleName,
					},
				});
			} catch (superErr) {
				const status = superErr?.response?.status ?? err?.response?.status;
				if (status !== 401) {
					console.warn(
						"[initAuth] Silent refresh failed — user must log in.",
						status,
						superErr?.message ?? err?.message,
					);
				}
				clearToken();
				set({ authReady: true, isAuthenticated: false });
			}
		} finally {
			set({ _initInProgress: false });
		}
	},

	/** Step-1 of 2-step login. Returns { data, error }. */
	lookupUser: async (username) => {
		try {
			const { data } = await axios.post(
				"/api/auth/lookup",
				{ username },
				{ headers: { "Content-Type": "application/json" } },
			);
			if (data.tenantId) setTenantId(data.tenantId);
			return { data: { ...data, isSuperAdmin: false }, error: null };
		} catch (err) {
			// Fallback: check SaaS superadmin account lookup
			try {
				const { data } = await axios.post(
					"/api/superadmin/lookup",
					{ username },
					{ headers: { "Content-Type": "application/json" } },
				);
				return { data: { ...data, isSuperAdmin: true }, error: null };
			} catch (superErr) {
				const msg =
					superErr.response?.data?.message ||
					err.response?.data?.message ||
					"No account found with that username.";
				return { data: null, error: msg };
			}
		}
	},

	/** Real API login. Returns null on success, error message on failure. */
	login: async (email, password, hCaptchaToken = "", opts = {}) => {
		const isSuperAdmin = !!opts.isSuperAdmin;
		try {
			const { data } = await axios.post(
				isSuperAdmin ? "/api/superadmin/login" : "/api/auth/login",
				{ usernameOrEmail: email, password, hCaptchaToken },
				{
					headers: {
						"Content-Type": "application/json",
						...(isSuperAdmin ? {} : { "X-Tenant-ID": getTenantId() }),
					},
					withCredentials: true,
				},
			);
			setToken(data.accessToken);
			const role = _mapRoleName(data.user?.roleName);
			set({
				isAuthenticated: true,
				authReady: true,
				isDemoMode: false,
				currentRole: role,
				mustChangePassword: data.mustChangePassword ?? false,
				user: {
					id: data.user?.userId,
					name: data.user?.fullName,
					email: data.user?.email,
					avatar: data.user?.avatarUrl ?? null,
					roleName: data.user?.roleName,
				},
			});
			return null; // success
		} catch (err) {
			const data = err.response?.data ?? {};
			const status = err.response?.status;

			// FluentValidation 400 — flatten { errors: { Field: ["msg", ...] } }
			if (status === 400 && data.errors && typeof data.errors === "object") {
				const firstField = Object.keys(data.errors)[0];
				const firstMsg = Array.isArray(data.errors[firstField])
					? data.errors[firstField][0]
					: data.errors[firstField];
				if (firstMsg) return String(firstMsg);
			}

			// Rate-limited
			if (status === 429) {
				return "Too many sign-in attempts. Please wait a minute and try again.";
			}

			// Network / server-side crash
			if (!err.response) {
				return "Cannot reach the server. Check your internet connection.";
			}
			if (status >= 500) {
				return "The server hit an unexpected error. Please try again in a moment.";
			}

			const rawMsg =
				data.message ||
				data.error ||
				// Only use `title` if it's not the generic ProblemDetails placeholder
				(data.title && data.title !== "One or more validation errors occurred."
					? data.title
					: null) ||
				"Login failed. Check your credentials.";

			if (typeof rawMsg === "string" && rawMsg.startsWith("ACCOUNT_LOCKED:")) {
				const parts = rawMsg.split(":");
				const seconds = Number(parts[1] || 0);
				const mins = Math.max(1, Math.ceil(seconds / 60));
				return `Your account has been locked due to too many failed attempts. Try again in about ${mins} minute(s).`;
			}
			if (
				typeof rawMsg === "string" &&
				rawMsg.startsWith("INVALID_CREDENTIALS:")
			) {
				const attemptsLeft = Number(rawMsg.split(":")[1] || 0);
				if (attemptsLeft > 0) {
					return `Invalid username or password. ${attemptsLeft} attempt(s) left before your account is locked.`;
				}
				return "Invalid username or password.";
			}
			if (rawMsg === "INVALID_CREDENTIALS")
				return "Invalid username or password.";
			if (rawMsg === "CAPTCHA_FAILED")
				return "CAPTCHA verification failed. Please complete it again.";
			if (rawMsg === "ACCOUNT_INACTIVE")
				return "This account has been deactivated. Contact your administrator.";
			if (rawMsg === "ACCOUNT_LOCKED")
				return "Your account is currently locked. Try again later.";
			if (rawMsg === "SESSION_REVOKED")
				return "Your session has expired. Please sign in again.";
			return rawMsg; // last-resort
		}
	},

	/** Called after successful onboarding API response. Sets auth state + tenant context. */
	completeOnboarding: (data) => {
		setToken(data.accessToken);
		setTenantId(data.tenantId);
		const role = _mapRoleName(data.user?.roleName);
		set({
			isAuthenticated: true,
			authReady: true,
			isDemoMode: false,
			currentRole: role,
			mustChangePassword: true,
			user: {
				id: data.user?.userId,
				name: data.user?.fullName,
				email: data.user?.email,
				avatar: null,
				roleName: data.user?.roleName,
			},
		});
	},

	logout: async () => {
		try {
			await axios.post(
				"/api/auth/logout",
				{},
				{
					headers: { "X-Tenant-ID": getTenantId() },
					withCredentials: true,
				},
			);
		} catch {
			// silently ignore logout errors
		}
		clearToken();
		set({
			isAuthenticated: false,
			authReady: true,
			isDemoMode: false,
			currentRole: SYSTEM_ROLES.TENANT_OWNER,
			user: null,
		});
	},

	/** Demo mode: switch to a local mock role without API call */
	switchRole: (role) => {
		const mockUser = MOCK_USERS[role] ?? MOCK_USERS[SYSTEM_ROLES.TENANT_OWNER];
		set({
			currentRole: role,
			authReady: true,
			user: {
				id: mockUser.id,
				name: mockUser.name,
				email: mockUser.email,
				avatar: null,
			},
			isAuthenticated: true,
			isDemoMode: true,
		});
	},

	/** Check if current role has access to a module */
	canAccess: (module) => {
		const access = ROLE_MODULE_ACCESS[get().currentRole];
		return access ? (access[module] ?? false) : false;
	},

	/** Check granular permission */
	can: (permission) => {
		const role = get().currentRole;
		const privileged = [SYSTEM_ROLES.SUPERADMIN, SYSTEM_ROLES.TENANT_OWNER];
		if (privileged.includes(role)) return true;
		if (role === SYSTEM_ROLES.MANAGER) {
			const mgr = [
				"VIEW_REPORTS",
				"PROCESS_SALE",
				"VOID_ORDER",
				"APPLY_DISCOUNT",
				"VIEW_INVENTORY",
				"EDIT_INVENTORY",
				"LOG_WASTAGE",
				"CREATE_PO",
				"RECEIVE_GOODS",
				"MANAGE_PRODUCTS",
				"MANAGE_CATEGORIES",
				"CLOCK_IN_OUT",
				"MANAGE_SCHEDULE",
			];
			return mgr.includes(permission);
		}
		if (role === SYSTEM_ROLES.BARISTA) {
			return ["PROCESS_SALE", "CLOCK_IN_OUT"].includes(permission);
		}
		if (role === SYSTEM_ROLES.INVENTORY_MANAGER) {
			return [
				"VIEW_INVENTORY",
				"EDIT_INVENTORY",
				"LOG_WASTAGE",
				"CREATE_PO",
				"RECEIVE_GOODS",
				"VIEW_REPORTS",
				"MANAGE_PRODUCTS",
				"MANAGE_CATEGORIES",
			].includes(permission);
		}
		if (role === SYSTEM_ROLES.HR_ACCOUNTANT) {
			return [
				"VIEW_PAYROLL",
				"PROCESS_PAYROLL",
				"VIEW_REPORTS",
				"EXPORT_REPORTS",
				"MANAGE_USERS",
				"VIEW_AUDIT_LOGS",
				"CLOCK_IN_OUT",
				"MANAGE_SCHEDULE",
			].includes(permission);
		}
		return false;
	},

	getRoleInfo: () => ROLE_MODULE_ACCESS[get().currentRole],
}));
