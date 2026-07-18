// --- Audit Log Store ------------------------------------------------------
// ISOLATED security audit logs and system audit logs.
// Security logs: auth events, permission violations, manager overrides.
// System logs: CRUD operations, API calls, errors, stock deductions.
// BroadcastChannel: syncs log entries across open tabs in real time.

import { create } from "zustand";

// --- Cross-Tab Sync -------------------------------------------------------
const auditChannel =
	typeof window !== "undefined"
		? new BroadcastChannel("brewtracks-audit")
		: null;

// --- Seed Data ------------------------------------------------------------
const securitySeed = [
	{
		id: "sec-001",
		type: "LOGIN_SUCCESS",
		user: "lena.reyes@brewsnblooms.ph",
		role: "tenant_owner",
		ip: "192.168.1.101",
		timestamp: "2026-04-10T00:32:01",
		details: "Successful login from Chrome/Windows",
		severity: "low",
	},
	{
		id: "sec-002",
		type: "LOGIN_FAILED",
		user: "unknown@example.com",
		role: null,
		ip: "45.33.12.110",
		timestamp: "2026-04-10T00:28:15",
		details: "Failed login attempt  invalid credentials (Attempt 1/5)",
		severity: "medium",
	},
	{
		id: "sec-003",
		type: "VOID_AUTHORIZED",
		user: "marco.delacruz@brewsnblooms.ph",
		role: "manager",
		ip: "192.168.1.102",
		timestamp: "2026-04-10T00:47:12",
		details: "Manager PIN override  Void order ORD-20260410-004",
		severity: "low",
	},
	{
		id: "sec-004",
		type: "PERMISSION_DENIED",
		user: "sofia.tan@brewsnblooms.ph",
		role: "barista",
		ip: "192.168.1.103",
		timestamp: "2026-04-10T00:45:00",
		details: "Attempted to access /dashboard/payroll  Access Denied",
		severity: "medium",
	},
	{
		id: "sec-005",
		type: "ROLE_CHANGED",
		user: "lena.reyes@brewsnblooms.ph",
		role: "tenant_owner",
		ip: "192.168.1.101",
		timestamp: "2026-04-10T00:30:45",
		details: "Role assigned to emp-006: Senior Barista -> Barista",
		severity: "low",
	},
	{
		id: "sec-006",
		type: "BRUTE_FORCE",
		user: "unknown@attacker.com",
		role: null,
		ip: "178.62.44.99",
		timestamp: "2026-04-10T00:15:22",
		details:
			"Brute force detected  5 failed attempts from same IP. Account locked.",
		severity: "high",
	},
];

const systemSeed = [
	{
		id: "sys-001",
		type: "ORDER_COMPLETED",
		user: "sofia.tan",
		module: "POS",
		action: "CREATE",
		entity: "Order",
		entityId: "ORD-20260410-001",
		details:
			"Order Php 537.60 via GCash  Stock deducted [ing-001: -36g, ing-002: -400ml]",
		timestamp: "2026-04-10T00:32:20",
	},
	{
		id: "sys-002",
		type: "STOCK_DEDUCTED",
		user: "system",
		module: "Inventory",
		action: "UPDATE",
		entity: "Ingredient",
		entityId: "ing-003",
		details: "Oat Milk: 600ml -> 400ml (auto-deduction on ORD-20260410-002)",
		timestamp: "2026-04-10T00:15:00",
	},
	{
		id: "sys-003",
		type: "LOW_STOCK_ALERT",
		user: "system",
		module: "Inventory",
		action: "ALERT",
		entity: "Ingredient",
		entityId: "ing-009",
		details: "Matcha Powder fell below critical threshold (95g <= 100g)",
		timestamp: "2026-04-10T00:15:01",
	},
	{
		id: "sys-004",
		type: "ORDER_VOIDED",
		user: "marco.delacruz",
		module: "POS",
		action: "DELETE",
		entity: "Order",
		entityId: "ORD-20260410-004",
		details: "Void authorized by Manager  Reason: Customer changed order",
		timestamp: "2026-04-10T00:47:13",
	},
	{
		id: "sys-005",
		type: "INGREDIENT_ADDED",
		user: "lena.reyes",
		module: "Inventory",
		action: "CREATE",
		entity: "Ingredient",
		entityId: "ing-011",
		details: "Added: Brown Sugar 500g, Critical: 100g, Supplier: SweetLeaf",
		timestamp: "2026-04-10T00:35:00",
	},
	{
		id: "sys-006",
		type: "PO_CREATED",
		user: "marco.delacruz",
		module: "Procurement",
		action: "CREATE",
		entity: "PurchaseOrder",
		entityId: "PO-003",
		details: "Purchase Order PO-003 created  Benguet Coffee Co.  Php 1,850",
		timestamp: "2026-04-10T00:40:00",
	},
	{
		id: "sys-007",
		type: "PAYROLL_PROCESSED",
		user: "lena.reyes",
		module: "Payroll",
		action: "UPDATE",
		entity: "PayrollRun",
		entityId: "PAY-2026-04",
		details: "Payroll processed: Apr 1-15  Total: Php 41,240  5 employees",
		timestamp: "2026-04-10T00:55:00",
	},
	{
		id: "sys-008",
		type: "SENTRY_ERROR",
		user: "system",
		module: "System",
		action: "ERROR",
		entity: "API",
		entityId: "paymongo",
		details: "PayMongo webhook timeout  retrying in 30s (Attempt 1/3)",
		timestamp: "2026-04-10T00:20:00",
	},
];

let auditCounter = 1000;

export const useAuditStore = create((set, get) => {
	// Listen for log entries broadcast from other tabs
	if (auditChannel) {
		auditChannel.onmessage = (e) => {
			if (e.data?.action === "SECURITY_LOG")
				set((s) => ({ securityLogs: [e.data.entry, ...s.securityLogs] }));
			if (e.data?.action === "SYSTEM_LOG")
				set((s) => ({ systemLogs: [e.data.entry, ...s.systemLogs] }));
		};
	}

	return {
		// Isolated logs  NEVER mix these two
		securityLogs: securitySeed,
		systemLogs: systemSeed,

		// -- Write Actions ------------------------------------------------------

		/** Log a security event (auth, access control, overrides) */
		logSecurity: ({
			type,
			user,
			role,
			ip = "",
			details,
			severity = "low",
		}) => {
			const entry = {
				id: `sec-${++auditCounter}`,
				type,
				user: user ?? "system",
				role,
				ip,
				details,
				severity,
				timestamp: new Date().toISOString(),
			};
			set((s) => ({ securityLogs: [entry, ...s.securityLogs] }));
			auditChannel?.postMessage({ action: "SECURITY_LOG", entry });
		},

		/** Log a system/CRUD event (orders, inventory, procurement, etc.) */
		logSystem: ({ type, user, module, action, entity, entityId, details }) => {
			const entry = {
				id: `sys-${++auditCounter}`,
				type,
				user: user ?? "system",
				module,
				action,
				entity,
				entityId,
				details,
				timestamp: new Date().toISOString(),
			};
			set((s) => ({ systemLogs: [entry, ...s.systemLogs] }));
			auditChannel?.postMessage({ action: "SYSTEM_LOG", entry });
		},

		// -- Query Helpers ------------------------------------------------------
		getHighSeverityAlerts: () =>
			get().securityLogs.filter(
				(l) => l.severity === "high" || l.severity === "critical",
			),

		getRecentSystemLogs: (n = 10) => get().systemLogs.slice(0, n),

		getModuleLogs: (module) =>
			get().systemLogs.filter((l) => l.module === module),
	};
});
