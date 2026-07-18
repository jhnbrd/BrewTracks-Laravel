// ─── Void / Soft-Delete Approval Store ────────────────────────────────────
// All void and soft-delete requests funnel through here for manager/owner review.
// BroadcastChannel: syncs approval state across open tabs in real time.

import { create } from "zustand";
import apiClient from "../lib/apiClient";

const approvalChannel =
	typeof window !== "undefined"
		? new BroadcastChannel("brewtracks-approvals")
		: null;

const mapItem = (item) => ({
	id: String(item.requestId ?? item.id),
	type: item.requestType ?? item.type ?? "SOFT_DELETE",
	module: item.module ?? "",
	entityType: item.entityType ?? "",
	entityId: item.entityId ?? "",
	entityName: item.entityName ?? "",
	requestedBy: item.requestedByName ?? item.requestedBy ?? "",
	requestedAt: item.requestedAt ?? "",
	reason: item.reason ?? "",
	amount: item.amount ?? null,
	status: (item.status ?? "pending").toLowerCase(),
	resolvedBy: item.resolvedByName ?? item.resolvedBy ?? null,
	resolvedAt: item.resolvedAt ?? null,
	resolutionNote: item.resolutionNote ?? null,
});

export const useApprovalStore = create((set, get) => {
	if (approvalChannel) {
		approvalChannel.onmessage = (e) => {
			const { action, entry, id } = e.data ?? {};
			if (action === "REQUEST")
				set((s) => ({ pendingRequests: [entry, ...s.pendingRequests] }));
			if (action === "APPROVE" || action === "REJECT")
				set((s) => ({
					pendingRequests: s.pendingRequests.filter((r) => r.id !== id),
					historyRequests: [entry, ...s.historyRequests],
				}));
		};
	}
	return {
		pendingRequests: [],
		historyRequests: [],
		loading: false,
		error: null,

		loadPending: async () => {
			set({ loading: true, error: null });
			try {
				const { data } = await apiClient.get("/approvals/pending");
				set({ pendingRequests: (data ?? []).map(mapItem), loading: false });
			} catch (err) {
				set({
					loading: false,
					error:
						err?.response?.data?.message ?? "Failed to load pending requests.",
				});
			}
		},

		loadHistory: async () => {
			set({ loading: true, error: null });
			try {
				const { data } = await apiClient.get("/approvals/history");
				set({ historyRequests: (data ?? []).map(mapItem), loading: false });
			} catch (err) {
				set({
					loading: false,
					error: err?.response?.data?.message ?? "Failed to load history.",
				});
			}
		},

		requestApproval: async (item) => {
			const payload = {
				requestType: item.type ?? "SOFT_DELETE",
				module: item.module ?? "",
				entityType: item.entityType ?? "",
				entityId: item.entityId ?? "",
				entityName: item.entityName ?? "",
				reason: item.reason ?? "",
				amount: item.amount ?? null,
			};
			const { data } = await apiClient.post("/approvals", payload);
			const entry = mapItem(data);
			set((s) => ({ pendingRequests: [entry, ...s.pendingRequests] }));
			approvalChannel?.postMessage({ action: "REQUEST", entry });
			return entry.id;
		},

		approveRequest: async (id, note) => {
			const { data } = await apiClient.post(`/approvals/${id}/resolve`, {
				approved: true,
				note: note ?? null,
			});
			const entry = mapItem(data);
			set((s) => ({
				pendingRequests: s.pendingRequests.filter((r) => r.id !== String(id)),
				historyRequests: [entry, ...s.historyRequests],
			}));
			approvalChannel?.postMessage({
				action: "APPROVE",
				id: String(id),
				entry,
			});
		},

		rejectRequest: async (id, reason) => {
			const { data } = await apiClient.post(`/approvals/${id}/resolve`, {
				approved: false,
				note: reason ?? null,
			});
			const entry = mapItem(data);
			set((s) => ({
				pendingRequests: s.pendingRequests.filter((r) => r.id !== String(id)),
				historyRequests: [entry, ...s.historyRequests],
			}));
			approvalChannel?.postMessage({ action: "REJECT", id: String(id), entry });
		},

		getPendingCount: () => get().pendingRequests.length,
	};
});
