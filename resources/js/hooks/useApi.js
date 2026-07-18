// ─── Centralized API Query Hooks ─────────────────────────────────────────
// All TanStack Query hooks for every module. Pages import from here.

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "../lib/apiClient";
import { getApiErrorMessage } from "../lib/apiErrors";
import toast from "react-hot-toast";

// ─── Dashboard ───────────────────────────────────────────────────────────

export const useDashboardSummary = (period = "week") =>
	useQuery({
		queryKey: ["dashboard", "summary", period],
		queryFn: () =>
			apiClient
				.get(`/dashboard/summary?period=${period}`)
				.then((r) => r.data?.data ?? r.data),
	});

export const useDashboardRevenue = (period = "week") =>
	useQuery({
		queryKey: ["dashboard", "revenue", period],
		queryFn: () =>
			apiClient
				.get(`/dashboard/revenue?period=${period}`)
				.then((r) => r.data?.data ?? r.data),
	});

export const useDashboardTopProducts = (period = "week") =>
	useQuery({
		queryKey: ["dashboard", "top-products", period],
		queryFn: () =>
			apiClient
				.get(`/dashboard/top-products?period=${period}`)
				.then((r) => r.data?.data ?? r.data),
	});

export const useDashboardAlerts = () =>
	useQuery({
		queryKey: ["dashboard", "alerts"],
		queryFn: () =>
			apiClient.get("/dashboard/alerts").then((r) => r.data?.data ?? r.data),
	});

export const useMyShift = () =>
	useQuery({
		queryKey: ["dashboard", "shift"],
		queryFn: () =>
			apiClient.get("/dashboard/shift").then((r) => r.data?.data ?? r.data),
	});

export const useInventoryAlerts = () =>
	useQuery({
		queryKey: ["dashboard", "inventory-alerts"],
		queryFn: () =>
			apiClient
				.get("/dashboard/inventory-alerts")
				.then((r) => r.data?.data ?? r.data),
	});

// ─── Products ────────────────────────────────────────────────────────────

export const useProducts = (params = {}) => {
	const {
		categoryId,
		search,
		page = 1,
		pageSize = 50,
		enabled = true,
	} = params;
	return useQuery({
		queryKey: ["products", { categoryId, search, page, pageSize }],
		enabled,
		queryFn: () => {
			const q = new URLSearchParams();
			if (categoryId) q.set("categoryId", categoryId);
			if (search) q.set("search", search);
			q.set("page", page);
			q.set("pageSize", pageSize);
			return apiClient
				.get(`/products?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});
};

export const useProductCategories = () =>
	useQuery({
		queryKey: ["products", "categories"],
		queryFn: () =>
			apiClient.get("/products/categories").then((r) => r.data?.data ?? r.data),
	});

export const useCreateProduct = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/products", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["products"] });
			toast.success("Product created");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to create product")),
	});
};

export const useUpdateProduct = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/products/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["products"] });
			toast.success("Product updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update product")),
	});
};

export const useDeleteProduct = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.delete(`/products/${id}`),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["products"] });
			toast.success("Product archived");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to archive product")),
	});
};

export const useCreateCategory = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/products/categories", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["products", "categories"] });
			toast.success("Category created");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to create category")),
	});
};

export const useUpdateCategory = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/products/categories/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["products", "categories"] });
			toast.success("Category updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update category")),
	});
};

export const useDeleteCategory = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.delete(`/products/categories/${id}`),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["products", "categories"] });
			toast.success("Category deleted");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to delete category")),
	});
};

// ─── Inventory ───────────────────────────────────────────────────────────

export const useIngredients = (params = {}) => {
	const { search, page = 1, pageSize = 50 } = params;
	return useQuery({
		queryKey: ["inventory", "ingredients", { search, page, pageSize }],
		queryFn: () => {
			const q = new URLSearchParams({ page, pageSize });
			if (search) q.set("search", search);
			return apiClient
				.get(`/inventory/ingredients?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});
};

export const useCreateIngredient = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/inventory/ingredients", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["inventory"] });
			toast.success("Ingredient added");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to add ingredient")),
	});
};

export const useUpdateIngredient = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/inventory/ingredients/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["inventory"] });
			toast.success("Ingredient updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update ingredient")),
	});
};

export const useAdjustStock = () => {
	const qc = useQueryClient();
	return useMutation({
		// D-01 fix: ID belongs in the request body, not the route.
		// Backend: POST /api/inventory/ingredients/adjust  { ingredientId, quantity, reason }
		mutationFn: ({ id, delta, reason }) =>
			apiClient
				.post("/inventory/ingredients/adjust", {
					ingredientId: id,
					quantity: Number(delta),
					reason,
				})
				.then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["inventory"] });
			toast.success("Stock adjusted");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to adjust stock")),
	});
};

export const useBatches = (params = {}) => {
	const { page = 1, pageSize = 25 } = params;
	return useQuery({
		queryKey: ["inventory", "batches", { page, pageSize }],
		queryFn: () =>
			apiClient
				.get(`/inventory/batches?page=${page}&pageSize=${pageSize}`)
				.then((r) => r.data?.data ?? r.data),
	});
};

export const useCreateBatch = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/inventory/batches", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["inventory", "batches"] });
			toast.success("Batch recorded");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to record batch")),
	});
};

// ─── Orders ──────────────────────────────────────────────────────────────

export const useOrders = (params = {}) => {
	const { scope = "day", status, page = 1, pageSize = 25 } = params;
	return useQuery({
		queryKey: ["orders", { scope, status, page, pageSize }],
		queryFn: () => {
			const q = new URLSearchParams({ scope, page, pageSize });
			if (status) q.set("status", status);
			return apiClient.get(`/orders?${q}`).then((r) => r.data?.data ?? r.data);
		},
	});
};

export const useCreateOrder = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/orders", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["orders"] });
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Order failed")),
	});
};

export const useVoidOrder = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, reason }) =>
			apiClient.post(`/orders/${id}/void`, { reason }).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["orders"] });
			toast.success("Order voided");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to void order")),
	});
};

export const useApproveVoid = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient.post(`/orders/${id}/approve-void`).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["orders"] });
			toast.success("Void approved");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to approve void")),
	});
};

export const useRejectVoid = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient.post(`/orders/${id}/reject-void`).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["orders"] });
			toast.success("Void rejected");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to reject void")),
	});
};

// ─── Payroll ─────────────────────────────────────────────────────────────

export const usePayrollRuns = (params = {}) => {
	const { page = 1, pageSize = 25 } = params;
	return useQuery({
		queryKey: ["payroll", "runs", { page, pageSize }],
		queryFn: () =>
			apiClient
				.get(`/payroll?page=${page}&pageSize=${pageSize}`)
				.then((r) => r.data?.data ?? r.data),
	});
};

export const useComputePayroll = () => {
	const qc = useQueryClient();
	return useMutation({
		// D-08 fix: Two-step flow — create run first if no ID exists, then compute.
		// Backend: POST /api/payroll  →  POST /api/payroll/{id}/compute
		mutationFn: async ({ payrollRunId, ...body }) => {
			if (payrollRunId) {
				// Advance an existing draft run to computed state.
				return apiClient
					.post(`/payroll/${payrollRunId}/compute`)
					.then((r) => r.data?.data ?? r.data);
			}
			// Create a new run from a date-range, then immediately compute it.
			const created = await apiClient
				.post("/payroll", body)
				.then((r) => r.data?.data ?? r.data);
			const newId = created?.payrollRunId ?? created?.id;
			if (!newId) throw new Error("Server did not return a payroll run ID after creation.");
			return apiClient
				.post(`/payroll/${newId}/compute`)
				.then((r) => r.data?.data ?? r.data);
		},
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["payroll"] });
			toast.success("Payroll computed");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to compute payroll")),
	});
};

export const useApprovePayroll = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient.post(`/payroll/${id}/approve`).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["payroll"] });
			toast.success("Payroll approved");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to approve payroll")),
	});
};

export const useReleasePayroll = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient.post(`/payroll/${id}/release`).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["payroll"] });
			toast.success("Payroll released");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to release payroll")),
	});
};

// ─── Employees ───────────────────────────────────────────────────────────

export const useEmployees = (params = {}) => {
	const { page = 1, pageSize = 50 } = params;
	return useQuery({
		queryKey: ["employees", { page, pageSize }],
		queryFn: () =>
			apiClient
				.get(`/employees?page=${page}&pageSize=${pageSize}`)
				.then((r) => {
					const payload = r.data?.data ?? r.data;
					if (payload?.items) return payload;
					if (Array.isArray(payload)) {
						return {
							items: payload,
							totalCount: payload.length,
							page,
							pageSize,
						};
					}
					return { items: [], totalCount: 0, page, pageSize };
				}),
	});
};

export const useCreateEmployee = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/employees", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["employees"] });
			toast.success("Employee added");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to add employee")),
	});
};

export const useUpdateEmployee = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/employees/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["employees"] });
			toast.success("Employee updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update employee")),
	});
};

export const useDeactivateEmployee = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.delete(`/employees/${id}`),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["employees"] });
			toast.success("Employee deactivated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to deactivate")),
	});
};

// ─── Procurement ─────────────────────────────────────────────────────────

export const usePurchaseOrders = (params = {}) => {
	const { page = 1, pageSize = 25 } = params;
	return useQuery({
		queryKey: ["procurement", "orders", { page, pageSize }],
		queryFn: () =>
			apiClient
				.get(`/procurement/purchase-orders?page=${page}&pageSize=${pageSize}`)
				.then((r) => r.data?.data ?? r.data),
	});
};

export const useSuppliers = () =>
	useQuery({
		queryKey: ["procurement", "suppliers"],
		queryFn: () =>
			apiClient
				.get("/procurement/suppliers")
				.then((r) => r.data?.data ?? r.data),
	});

export const useCreatePO = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/procurement/purchase-orders", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["procurement"] });
			toast.success("Purchase order created");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to create PO")),
	});
};

export const useReceivePO = () => {
	const qc = useQueryClient();
	return useMutation({
		// Scalar id — call site: receivePO.mutateAsync(po.id)
		// Body is an empty items array (simple "mark received" flow).
		mutationFn: (id) =>
			apiClient
				.post(`/procurement/purchase-orders/${id}/receive`, [])
				.then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["procurement"] });
			toast.success("PO received");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to receive PO")),
	});
};

export const useCancelPO = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient
				.post(`/procurement/purchase-orders/${id}/cancel`)
				.then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["procurement"] });
			toast.success("Purchase order cancelled");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to cancel PO")),
	});
};

export const useCreateSupplier = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/procurement/suppliers", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["procurement", "suppliers"] });
			toast.success("Supplier added");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to add supplier")),
	});
};

export const useUpdateSupplier = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/procurement/suppliers/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["procurement", "suppliers"] });
			toast.success("Supplier updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update supplier")),
	});
};

// ─── Ledger ──────────────────────────────────────────────────────────────

export const useLedgerEntries = (params = {}) => {
	const { page = 1, pageSize = 50, fromDate, toDate } = params;
	return useQuery({
		queryKey: ["ledger", { page, pageSize, fromDate, toDate }],
		queryFn: () => {
			const q = new URLSearchParams({ page, pageSize });
			if (fromDate) q.set("from", fromDate);
			if (toDate) q.set("to", toDate);
			return apiClient
				.get(`/ledger?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});
};

export const useCreateLedgerEntry = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/ledger", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["ledger"] });
			toast.success("Entry created");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to create entry")),
	});
};

export const useVerifyLedgerEntry = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient.post(`/ledger/${id}/verify`).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["ledger"] });
			toast.success("Entry verified");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to verify")),
	});
};

export const useVoidLedgerEntry = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, reason }) =>
			apiClient
				.post(`/ledger/${id}/void`, { voidReason: reason })
				.then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["ledger"] });
			toast.success("Entry voided");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to void entry")),
	});
};

// ─── Shifts / Schedule ───────────────────────────────────────────────────

export const useShifts = (params = {}) => {
	const { date, page = 1, pageSize = 50 } = params;
	return useQuery({
		queryKey: ["shifts", { date, page, pageSize }],
		queryFn: () => {
			const q = new URLSearchParams({ page, pageSize });
			if (date) q.set("date", date);
			return apiClient.get(`/shifts?${q}`).then((r) => r.data?.data ?? r.data);
		},
	});
};

export const useClockIn = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/shifts/clock-in", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["shifts"] });
			toast.success("Clocked in");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to clock in")),
	});
};

export const useClockInByPin = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/shifts/clock-in-by-pin", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["shifts"] });
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to clock in")),
	});
};

export const useClockOutByPin = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/shifts/clock-out-by-pin", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["shifts"] });
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to clock out")),
	});
};

export const useRoster = () =>
	useQuery({
		queryKey: ["shifts", "roster"],
		queryFn: () =>
			apiClient.get("/shifts/roster").then((r) => r.data?.data ?? r.data),
	});

export const useAddSchedule = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/shifts/roster", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["shifts", "roster"] });
			toast.success("Schedule added");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Failed to add schedule")),
	});
};

export const useDeleteSchedule = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) =>
			apiClient.delete(`/shifts/roster/${id}`).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["shifts", "roster"] });
			toast.success("Schedule removed");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Failed to remove schedule")),
	});
};

export const useClockOut = () => {
	const qc = useQueryClient();
	return useMutation({
		// D-09 fix: anonymous body-based endpoint, no ID in the route.
		// Backend: POST /api/shifts/clock-out  { employeeCode, pin }
		mutationFn: (body) =>
			apiClient
				.post("/shifts/clock-out", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["shifts"] });
			toast.success("Clocked out");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to clock out")),
	});
};

// ─── Users ───────────────────────────────────────────────────────────────

export const useUsers = (params = {}) => {
	const { page = 1, pageSize = 50 } = params;
	return useQuery({
		queryKey: ["users", { page, pageSize }],
		queryFn: () =>
			apiClient
				.get(`/users?page=${page}&pageSize=${pageSize}`)
				.then((r) => r.data?.data ?? r.data),
	});
};

export const useCreateUser = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/users", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["users"] });
			toast.success("User created");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to create user")),
	});
};

export const useUpdateUser = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient.put(`/users/${id}`, body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["users"] });
			toast.success("User updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update user")),
	});
};

export const useDeactivateUser = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.delete(`/users/${id}`),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["users"] });
			toast.success("User deactivated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to deactivate user")),
	});
};

export const useUnlockUser = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.post(`/users/${id}/unlock`).then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["users"] });
			toast.success("User unlocked");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to unlock user")),
	});
};

export const useMyProfile = () =>
	useQuery({
		queryKey: ["users", "me"],
		queryFn: () =>
			apiClient.get("/users/profile").then((r) => r.data?.data ?? r.data),
	});

export const useUpdateMyProfile = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.put("/users/profile", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["users", "me"] });
			toast.success("Profile updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update profile")),
	});
};

// ─── Branches ────────────────────────────────────────────────────────────

export const useBranches = () =>
	useQuery({
		queryKey: ["branches"],
		queryFn: () =>
			apiClient.get("/branches").then((r) => r.data?.data ?? r.data),
	});

export const useCreateBranch = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.post("/branches", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["branches"] });
			toast.success("Branch created");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to create branch")),
	});
};

export const useUpdateBranch = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/branches/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["branches"] });
			toast.success("Branch updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update branch")),
	});
};

export const useDeleteBranch = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.delete(`/branches/${id}`),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["branches"] });
			toast.success("Branch deleted");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to delete branch")),
	});
};

// ─── Audit ───────────────────────────────────────────────────────────────

const auditFn = (type, params) => {
	const { page = 1, pageSize = 50 } = params;
	return apiClient
		.get(`/audit/${type}?page=${page}&pageSize=${pageSize}`)
		.then((r) => r.data?.data ?? r.data);
};

export const useAuditSecurity = (params = {}) =>
	useQuery({
		queryKey: ["audit", "security", params],
		queryFn: () => auditFn("security", params),
	});

export const useAuditTransactions = (params = {}) =>
	useQuery({
		queryKey: ["audit", "transactions", params],
		queryFn: () => auditFn("transactions", params),
	});

export const useAuditInventory = (params = {}) =>
	useQuery({
		queryKey: ["audit", "inventory", params],
		queryFn: () => auditFn("inventory", params),
	});

export const useAuditPayroll = (params = {}) =>
	useQuery({
		queryKey: ["audit", "payroll", params],
		queryFn: () => auditFn("payroll", params),
	});

export const useAuditProcurement = (params = {}) =>
	useQuery({
		queryKey: ["audit", "procurement", params],
		queryFn: () => auditFn("procurement", params),
	});

export const useAuditFinancial = (params = {}) =>
	useQuery({
		queryKey: ["audit", "financial", params],
		queryFn: () => auditFn("financial", params),
	});

export const useAuditSystem = (params = {}) =>
	useQuery({
		queryKey: ["audit", "system", params],
		queryFn: () => auditFn("system", params),
	});

// ─── Settings ────────────────────────────────────────────────────────────

export const useSettings = () =>
	useQuery({
		queryKey: ["settings"],
		queryFn: () =>
			apiClient.get("/settings").then((r) => r.data?.data ?? r.data),
	});

export const useUpdateSettings = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient.put("/settings", body).then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["settings"] });
			toast.success("Settings saved");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to save settings")),
	});
};

export const useSendTestEmail = () =>
	useMutation({
		mutationFn: () =>
			apiClient.post("/settings/test-email").then((r) => r.data?.data ?? r.data),
		onSuccess: () => toast.success("Test email sent — check your inbox."),
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to send test email")),
	});

export const useDatabaseStats = () =>
	useQuery({
		queryKey: ["settings", "database-stats"],
		queryFn: () =>
			apiClient
				.get("/settings/database-stats")
				.then((r) => r.data?.data ?? r.data),
	});

export const useCreateBackup = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: () =>
			apiClient.post("/settings/backup").then((r) => r.data?.data ?? r.data),
		onSuccess: (data) => {
			qc.invalidateQueries({ queryKey: ["settings"] });
			toast.success(data?.message ?? "Backup created.");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Backup failed")),
	});
};

export const useHealthCheck = () =>
	useMutation({
		mutationFn: () =>
			apiClient.get("/settings/health").then((r) => r.data?.data ?? r.data),
		onError: (e) => toast.error(getApiErrorMessage(e, "Health check failed")),
	});

export const useExportTenant = () =>
	useMutation({
		mutationFn: () =>
			apiClient.post("/settings/export").then((r) => r.data?.data ?? r.data),
		onSuccess: () => toast.success("Export ready — check your downloads."),
		onError: (e) => toast.error(getApiErrorMessage(e, "Export failed")),
	});

export const useRestoreBackup = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (file) => {
			const fd = new FormData();
			fd.append("file", file);
			return apiClient
				.post("/settings/restore", fd, {
					headers: { "Content-Type": "multipart/form-data" },
				})
				.then((r) => r.data?.data ?? r.data);
		},
		onSuccess: (data) => {
			qc.invalidateQueries({ queryKey: ["settings"] });
			toast.success(data?.message ?? "Restore completed.");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Restore failed")),
	});
};

export const useManagerDashboard = () =>
	useQuery({
		queryKey: ["dashboard", "manager"],
		queryFn: () =>
			apiClient.get("/dashboard/manager").then((r) => r.data?.data ?? r.data),
		refetchInterval: 60_000,
	});

export const usePublicCafe = (slug) =>
	useQuery({
		queryKey: ["public", "cafe", slug],
		queryFn: () =>
			apiClient
				.get(`/public/store/${slug}`)
				.then((r) => r.data?.data ?? r.data),
		enabled: Boolean(slug),
		retry: false,
	});

// ─── Reports ─────────────────────────────────────────────────────────────

export const useSalesReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "sales", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/sales?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useCogsReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "cogs", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/cogs?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const usePaymentBreakdownReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "payment-breakdown", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/payment-breakdown?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useBranchPerformanceReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "branch-performance", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/branch-performance?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useBestSellersReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "best-sellers", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/best-sellers?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useSlowMoversReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "slow-movers", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/slow-movers?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const usePayrollReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "payroll", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/payroll?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

// ─── Archive ─────────────────────────────────────────────────────────────

export const useArchivedItems = (params = {}) => {
	const { entityType, page = 1, pageSize = 25 } = params;
	return useQuery({
		queryKey: ["archive", { entityType, page, pageSize }],
		queryFn: () => {
			const q = new URLSearchParams({ page, pageSize });
			if (entityType) q.set("entityType", entityType);
			return apiClient.get(`/archive?${q}`).then((r) => r.data?.data ?? r.data);
		},
	});
};

export const useRestoreItem = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ entityType, entityId }) =>
			apiClient
				.post(`/archive/${entityType}/${entityId}/restore`)
				.then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["archive"] });
			toast.success("Item restored");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to restore item")),
	});
};

export const usePurgeItem = () => {
	const qc = useQueryClient();
	return useMutation({
		// Note: permanent purge requires a dedicated backend endpoint.
		// For now we reuse the restore route with a purge flag as a soft placeholder.
		// TODO: Add DELETE /api/archive/{type}/{id} route to api.php when ready.
		mutationFn: ({ entityType, entityId }) =>
			apiClient
				.post(`/archive/${entityType}/${entityId}/purge`)
				.then((r) => r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["archive"] });
			toast.success("Item permanently deleted");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to purge item")),
	});
};

// ─── Analytics Reports ────────────────────────────────────────────────────

export const useTrafficPatternReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "traffic-pattern", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/traffic-pattern?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useInventoryTurnoverReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "inventory-turnover", params],
		queryFn: () => {
			const q = new URLSearchParams(
				Object.fromEntries(Object.entries(params).filter(([, v]) => v != null && v !== "")),
			);
			return apiClient
				.get(`/reports/inventory-turnover?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useProfitabilityMatrixReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "profitability-matrix", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/profitability-matrix?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useOverheadAnalysisReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "overhead-analysis", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/overhead-analysis?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useAssociationAnalysisReport = (params = {}) =>
	useQuery({
		queryKey: ["reports", "association-analysis", params],
		queryFn: () => {
			const q = new URLSearchParams(params);
			return apiClient
				.get(`/reports/association-analysis?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

// ─── Indirect Costs ───────────────────────────────────────────────────────

export const useIndirectCosts = (params = {}) =>
	useQuery({
		queryKey: ["indirect-costs", params],
		queryFn: () => {
			const q = new URLSearchParams(
				Object.fromEntries(
					Object.entries(params).filter(([, v]) => v != null && v !== ""),
				),
			);
			return apiClient
				.get(`/inventory/indirect-costs?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useCreateIndirectCost = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data) =>
			apiClient
				.post("/inventory/indirect-costs", data)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["indirect-costs"] });
			toast.success("Indirect cost recorded");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to record indirect cost")),
	});
};

export const useUpdateIndirectCost = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...data }) =>
			apiClient
				.put(`/inventory/indirect-costs/${id}`, data)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["indirect-costs"] });
			toast.success("Cost updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update indirect cost")),
	});
};

export const useApproveIndirectCost = () => {
	const queryClient = useQueryClient();
	return useMutation({
		// Approve = update status to 'approved'
		mutationFn: (id) =>
			apiClient
				.put(`/inventory/indirect-costs/${id}`, { status: "approved" })
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["indirect-costs"] });
			toast.success("Cost approved");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to approve indirect cost")),
	});
};

export const useRejectIndirectCost = () => {
	const queryClient = useQueryClient();
	return useMutation({
		// Reject = update status to 'rejected' with reason
		mutationFn: ({ id, rejectedReason }) =>
			apiClient
				.put(`/inventory/indirect-costs/${id}`, { status: "rejected", rejectedReason })
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["indirect-costs"] });
			toast.success("Cost rejected");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to reject indirect cost")),
	});
};

// ─── Loyalty ──────────────────────────────────────────────────────────────

export const useLoyaltyCustomers = (params = {}) =>
	useQuery({
		queryKey: ["loyalty-customers", params],
		queryFn: () => {
			const q = new URLSearchParams(
				Object.fromEntries(
					Object.entries(params).filter(([, v]) => v != null && v !== ""),
				),
			);
			return apiClient
				.get(`/loyalty/customers?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useCreateLoyaltyCustomer = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data) =>
			apiClient
				.post("/loyalty/customers", data)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["loyalty-customers"] });
			toast.success("Customer enrolled in loyalty program");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to enroll customer")),
	});
};

export const useAddLoyaltyPoints = () => {
	const queryClient = useQueryClient();
	return useMutation({
		// Backend: PUT /loyalty/{id}  { points: N, note }  — increments the balance
		mutationFn: ({ customerId, points, note }) =>
			apiClient
				.put(`/loyalty/${customerId}`, { points, note })
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["loyalty-customers"] });
			toast.success("Points added");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to add loyalty points")),
	});
};

// ─── SuperAdmin ───────────────────────────────────────────────────────────

const formatDateParam = (d) => {
	if (!d) return null;
	const dt = d instanceof Date ? d : new Date(d);
	return dt.toISOString().slice(0, 10);
};

export const useSuperAdminActiveTenantCount = () =>
	useQuery({
		queryKey: ["superadmin", "tenant-count"],
		queryFn: () =>
			apiClient
				.get("/superadmin/tenants/count")
				.then((r) => r.data?.data ?? 0),
	});

export const useSuperAdminDashboard = (dateRange, compare = false) =>
	useQuery({
		queryKey: ["superadmin", "dashboard", dateRange, compare],
		queryFn: () => {
			const q = new URLSearchParams();
			if (dateRange?.start)
				q.set("fromDate", formatDateParam(dateRange.start));
			if (dateRange?.end) q.set("toDate", formatDateParam(dateRange.end));
			if (compare) q.set("compare", "true");
			return apiClient
				.get(`/superadmin/analytics/dashboard?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useSuperAdminSubscriptions = () =>
	useQuery({
		queryKey: ["superadmin", "subscriptions"],
		queryFn: () =>
			apiClient
				.get("/superadmin/subscriptions")
				.then((r) => r.data?.data ?? r.data),
	});

export const useSuperAdminAuditLogs = (dateRange, tenantId) =>
	useQuery({
		queryKey: ["superadmin", "audit", dateRange, tenantId],
		queryFn: () => {
			const q = new URLSearchParams();
			if (dateRange?.start)
				q.set("fromDate", formatDateParam(dateRange.start));
			if (dateRange?.end) q.set("toDate", formatDateParam(dateRange.end));
			if (tenantId != null && tenantId !== "saas")
				q.set("tenantId", tenantId);
			return apiClient
				.get(`/superadmin/audit-logs?${q}`)
				.then((r) => r.data?.data ?? r.data);
		},
	});

export const useSuperAdminSystemHealth = () =>
	useQuery({
		queryKey: ["superadmin", "system-health"],
		queryFn: () =>
			apiClient
				.get("/superadmin/system-health")
				.then((r) => r.data?.data ?? r.data),
	});

export const useSuperAdminTenantDetail = (tenantId, enabled = false) =>
	useQuery({
		queryKey: ["superadmin", "tenant", tenantId],
		enabled: enabled && !!tenantId,
		queryFn: () =>
			apiClient
				.get(`/superadmin/tenants/${tenantId}`)
				.then((r) => r.data?.data ?? r.data),
	});

export const useSuperAdminTenants = (params = {}) =>
	useQuery({
		queryKey: ["superadmin-tenants", params],
		queryFn: () => {
			const q = new URLSearchParams(
				Object.fromEntries(
					Object.entries(params).filter(([, v]) => v != null && v !== ""),
				),
			);
			return apiClient
				.get(`/superadmin/tenants?${q}`)
				.then((r) => {
					const payload = r.data?.data ?? r.data;
					if (payload?.items) return payload;
					return { items: Array.isArray(payload) ? payload : [], totalCount: 0, page: 1, pageSize: 10 };
				});
		},
	});

export const useBillingConfig = () =>
	useQuery({
		queryKey: ["billing", "config"],
		queryFn: () =>
			apiClient.get("/billing/config").then((r) => r.data?.data ?? r.data),
	});

// ─── Auth: Change Password ────────────────────────────────────────────────

export const useChangePassword = () =>
	useMutation({
		// Matches POST /api/auth/change-password in AuthController
		mutationFn: (body) =>
			apiClient.post("/auth/change-password", body).then((r) => r.data),
		onSuccess: () => toast.success("Password changed successfully"),
		onError: (e) =>
			toast.error(
				e.response?.data?.message ?? "Failed to change password",
			),
	});

// ─── Discounts ─────────────────────────────────────────────────────────────

export const useDiscounts = () =>
	useQuery({
		queryKey: ["settings", "discounts"],
		queryFn: () =>
			apiClient
				.get("/settings/discounts")
				.then((r) => r.data?.data ?? r.data),
	});

export const useDiscountSettings = () =>
	useQuery({
		queryKey: ["settings", "discounts", "settings"],
		queryFn: () =>
			apiClient
				.get("/settings/discounts")
				.then((r) => r.data?.data ?? r.data),
	});

export const useValidatePromo = () =>
	useMutation({
		mutationFn: (code) =>
			apiClient
				.post("/settings/discounts/validate", { code })
				.then((r) => r.data?.data ?? r.data),
	});

export const useCreateDiscount = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (body) =>
			apiClient
				.post("/settings/discounts", body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["settings", "discounts"] });
			toast.success("Discount created");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Failed to create discount")),
	});
};

export const useToggleDiscount = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, isActive }) =>
			apiClient
				.put(`/settings/discounts/${id}`, { isActive })
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["settings", "discounts"] });
			toast.success("Discount updated");
		},
		onError: (e) =>
			toast.error(getApiErrorMessage(e, "Failed to update discount")),
	});
};

export const useUpdateDiscount = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: ({ id, ...body }) =>
			apiClient
				.put(`/settings/discounts/${id}`, body)
				.then((r) => r.data?.data ?? r.data),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["settings", "discounts"] });
			toast.success("Discount updated");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Failed to update discount")),
	});
};

export const useDeleteDiscount = () => {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: (id) => apiClient.delete(`/settings/discounts/${id}`),
		onSuccess: () => {
			qc.invalidateQueries({ queryKey: ["settings", "discounts"] });
			toast.success("Discount deleted");
		},
		onError: (e) => toast.error(getApiErrorMessage(e, "Failed to delete discount")),
	});
};
