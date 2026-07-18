// ─── API Client ───────────────────────────────────────────────────────────
// Axios instance for BrewTracks Connected frontend.
// All requests include X-Tenant-ID. Bearer token is managed via
// setToken / clearToken so that useAuthStore can inject it without
// circular imports.

import axios from "axios";

// ── Tenant ID — dynamic to support onboarding of new tenants ──────────────
// Persisted in sessionStorage so it survives page refreshes within a session.
// Falls back to "1" for the dev-seeded tenant.
let _tenantId = sessionStorage.getItem("bt_tenant_id") ?? "1";

export const setTenantId = (id) => {
	_tenantId = String(id);
	sessionStorage.setItem("bt_tenant_id", _tenantId);
};
export const getTenantId = () => _tenantId;

// ── Module-level token storage (in-memory, not localStorage) ──────────────
let _accessToken = null;

export const setToken = (t) => {
	_accessToken = t;
};
export const clearToken = () => {
	_accessToken = null;
};
export const getToken = () => _accessToken;

// ── Base instance ─────────────────────────────────────────────────────────
const apiClient = axios.create({
	baseURL: "/api",
	timeout: 30_000,
	headers: {
		"Content-Type": "application/json",
	},
	withCredentials: true, // allows HTTP-only refresh-token cookie
});

// ── Request interceptor: attach bearer token + tenant ID ─────────────────
apiClient.interceptors.request.use((config) => {
	if (_accessToken) {
		config.headers.Authorization = `Bearer ${_accessToken}`;
	}
	// Don't send X-Tenant-ID for superadmin endpoints (they use SaaS DB, not tenant DB)
	if (!config.url?.startsWith("/superadmin")) {
		config.headers["X-Tenant-ID"] = _tenantId;
	}
	return config;
});

// ── Response interceptor: auto-refresh on 401 ─────────────────────────────
let _isRefreshing = false;
let _failedQueue = [];

const _processQueue = (err, token = null) => {
	_failedQueue.forEach(({ resolve, reject }) =>
		err ? reject(err) : resolve(token),
	);
	_failedQueue = [];
};

apiClient.interceptors.response.use(
	(res) => res,
	async (error) => {
		const original = error.config;

		if (error.response?.status === 401 && !original._retry) {
			if (_isRefreshing) {
				return new Promise((resolve, reject) => {
					_failedQueue.push({ resolve, reject });
				})
					.then((token) => {
						original.headers.Authorization = `Bearer ${token}`;
						return apiClient(original);
					})
					.catch(Promise.reject.bind(Promise));
			}

			original._retry = true;
			_isRefreshing = true;

			try {
				let data;
				try {
					const tenantRefresh = await axios.post(
						"/api/auth/refresh",
						{},
						{
							headers: { "X-Tenant-ID": _tenantId },
							withCredentials: true,
						},
					);
					data = tenantRefresh.data;
				} catch {
					const superadminRefresh = await axios.post(
						"/api/superadmin/refresh",
						{},
						{ withCredentials: true },
					);
					data = superadminRefresh.data;
				}
				setToken(data.accessToken);
				_processQueue(null, data.accessToken);
				original.headers.Authorization = `Bearer ${data.accessToken}`;
				return apiClient(original);
			} catch (refreshErr) {
				_processQueue(refreshErr, null);
				clearToken();
				// Let consumers handle the rejection (e.g. redirect to login)
				throw refreshErr;
			} finally {
				_isRefreshing = false;
			}
		}

		throw error;
	},
);

export default apiClient;
