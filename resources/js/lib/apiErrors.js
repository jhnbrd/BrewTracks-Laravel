// ─── API error message extraction ─────────────────────────────────────────
// Produces specific, user-facing messages from BrewTracks API responses.

const STATUS_MESSAGES = {
	400: 'The request was invalid. Check your input and try again.',
	401: 'Your session has expired or you are not signed in. Please log in again.',
	403: 'You do not have permission to perform this action.',
	404: 'The requested record was not found. It may have been removed.',
	409: 'This action conflicts with existing data. Refresh the page and try again.',
	422: 'Some fields failed validation. Review the form and try again.',
	429: 'Too many requests. Please wait a moment and try again.',
	500: 'A server error occurred. Try again later or contact support.',
	502: 'The server is temporarily unavailable. Try again in a few minutes.',
	503: 'This service is temporarily unavailable. Try again later.',
};

/**
 * @param {unknown} error - Axios error or generic Error
 * @param {string} fallback - Module-specific fallback when API sends no message
 */
export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
	if (!error) return fallback;

	const response = error.response;
	const data = response?.data;

	if (typeof data === 'string' && data.trim()) return data.trim();

	const message =
		data?.message ??
		data?.error?.message ??
		data?.title ??
		(Array.isArray(data?.errors)
			? data.errors.map((e) => e?.message ?? e).filter(Boolean).join(' ')
			: null) ??
		(typeof data?.errors === 'object' && data.errors !== null
			? Object.values(data.errors).flat().filter(Boolean).join(' ')
			: null);

	if (message && String(message).trim()) return String(message).trim();

	const status = response?.status;
	if (status && STATUS_MESSAGES[status]) return STATUS_MESSAGES[status];

	if (error.code === 'ERR_NETWORK' || !response) {
		return 'Cannot reach the server. Check your internet connection and that the API is running.';
	}

	if (error.message && !error.message.includes('Request failed')) {
		return error.message;
	}

	return fallback;
};
