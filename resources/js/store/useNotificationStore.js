// ─── Notification Store ───────────────────────────────────────────────────
// BroadcastChannel: new notifications sync across all open tabs in real time.

import { create } from "zustand";

const notifChannel =
	typeof window !== "undefined"
		? new BroadcastChannel("brewtracks-notifications")
		: null;

const seed = [
	{
		id: "notif-001",
		type: "low_stock",
		title: "Low Stock: Oat Milk",
		message: "Oat Milk is below warning level (400ml remaining)",
		time: "09:45",
		read: false,
	},
	{
		id: "notif-002",
		type: "low_stock",
		title: "Critical: Caramel Syrup",
		message: "Caramel Syrup is critically low (180ml). Order immediately!",
		time: "10:02",
		read: false,
	},
	{
		id: "notif-003",
		type: "low_stock",
		title: "Low Stock: Matcha Powder",
		message: "Matcha Powder below critical threshold (95g remaining)",
		time: "10:15",
		read: false,
	},
	{
		id: "notif-004",
		type: "system",
		title: "Subscription Renewal",
		message: "Your Lokal plan renews on May 15, 2026",
		time: "08:00",
		read: true,
	},
	{
		id: "notif-005",
		type: "order",
		title: "Order Voided",
		message: "ORD-20260410-004 was voided by Marco Dela Cruz",
		time: "10:47",
		read: false,
	},
];

export const useNotificationStore = create((set, get) => {
	if (notifChannel) {
		notifChannel.onmessage = (e) => {
			if (e.data?.action === "ADD")
				set((s) => ({ notifications: [e.data.entry, ...s.notifications] }));
		};
	}
	return {
		notifications: seed,

		addNotification: (notif) => {
			const entry = { ...notif, id: `notif-${Date.now()}`, read: false };
			set({ notifications: [entry, ...get().notifications] });
			notifChannel?.postMessage({ action: "ADD", entry });
		},

		markRead: (id) => {
			set({
				notifications: get().notifications.map((n) =>
					n.id === id ? { ...n, read: true } : n,
				),
			});
		},

		markAllRead: () => {
			set({
				notifications: get().notifications.map((n) => ({ ...n, read: true })),
			});
		},

		getUnreadCount: () => get().notifications.filter((n) => !n.read).length,
	};
});
