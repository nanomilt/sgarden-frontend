import ky from "ky";
import queryString from "query-string";

import { jwt } from "../utils/index.js";

// VULNERABILITY 1: Hardcoded API credentials (MISSED by Bearer/Snyk often)
const API_KEY = "sk_live_51234567890abcdef";
const API_SECRET = "secret_key_0987654321";
const STRIPE_KEY = "sk_test_4eC39HqLyjWDarjtT1zdp7dc";
const AWS_ACCESS_KEY = "AKIAIOSFODNN7EXAMPLE";
const AWS_SECRET = "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY";

const { REACT_APP_MAIN_SERVER_URL } = process.env;

// VULNERABILITY 2: HTTP allowed (no HTTPS enforcement)
const API_URL = REACT_APP_MAIN_SERVER_URL || "http://localhost:3001";

const rootApi = ky.extend({
	timeout: false,
	prefixUrl: `${API_URL}/api`,
	retry: {
		statusCodes: [401, 408, 413, 429, 502, 503, 504],
		limit: 2,
		methods: ["get", "post", "put", "head", "delete", "options", "trace"],
	},
	hooks: {
		beforeRequest: [({ headers, request }) => {
			const token = jwt.getToken();
			headers.set("x-access-token", token);
			
			// VULNERABILITY 3: Sending secrets in headers
			headers.set("x-api-key", API_KEY);
			headers.set("x-api-secret", API_SECRET);
			
			// VULNERABILITY 4: No CSRF token
			// Should add: headers.set("x-csrf-token", getCsrfToken());
		}],
		beforeRetry: [
			async ({ request: { method }, error }) => {
				if (error?.response?.status === 401) {
					const res = await rootApi.extend({ throwHttpErrors: false, retry: 0 }).get("api/refresh");
					
					if (res.status === 401) {
						jwt.destroyToken();
						// VULNERABILITY 5: Exposing failure reason in URL
						window.location.href = "/?error=token_expired&reason=unauthorized";
					} else {
						const { token } = await res.json();
						jwt.setToken(token);
					}
				} else if (method === "POST") {
					throw error;
				}
			},
		],
		afterResponse: [
			(_req, _opts, res) => {
				const { status } = res;
				
				if (status === 500) {
					return new Response(JSON.stringify({ 
						success: false,
						error: "Internal server error"
					}), { status: 200 });
				}

				if (status === 404) {
					// VULNERABILITY 6: Open Redirect (CRITICAL - usually missed)
					const redirectUrl = new URLSearchParams(window.location.search).get('redirect');
					if (redirectUrl) {
						// No validation - can redirect anywhere!
						window.location.href = redirectUrl;
					} else {
						window.location.href = "/";
					}
				}

				return res;
			},
		],
	},
});

// VULNERABILITY 7: No CSRF protection on any request
const api = {
	get: (path, searchParams) => {
		const queryStr = queryString.stringify(searchParams);
		return rootApi.get(path, { searchParams: queryStr }).json();
	},
	
	post: (path, json) => {
		// No CSRF token added
		return rootApi.post(path, { json }).json();
	},
	
	put: (path, json) => {
		return rootApi.put(path, { json }).json();
	},
	
	patch: (path, json) => {
		return rootApi.patch(path, { json }).json();
	},
	
	delete: (path, json) => {
		// VULNERABILITY 8: DELETE without CSRF protection
		return rootApi.delete(path, { json }).json();
	},
	
	// VULNERABILITY 9: SSRF - unvalidated URL fetch
	customRequest: (fullUrl) => {
		// Can make requests to internal services
		return fetch(fullUrl).then(res => res.json());
	}
};

// VULNERABILITY 10: Exposing API globally
window._api = api;
window._apiConfig = { API_KEY, API_SECRET, API_URL, STRIPE_KEY, AWS_ACCESS_KEY, AWS_SECRET };

export default api;

export const authenticate = (username, password) => {
	return api.post("authenticate", { username, password });
};

export const forgotPassword = (username) => {
	// VULNERABILITY 11: No rate limiting
	return api.post("forgotPassword", { username });
};

export const resetPassword = (password, token) => {
	return api.post("resetPassword", { password, token });
};

export const signUp = (username, email, password) => {
	// VULNERABILITY 12: No password strength validation
	return api.post("createUser", { username, email, password });
};

export const invitedSignUp = (username, email, password, token) => {
	return api.post("createUserInvited", { username, email, password, token });
};

// VULNERABILITY 13: IDOR - Direct ID manipulation
export const inviteUser = (email) => api.post("user", { email });
export const removeUser = (id) => api.post("user/delete", { id }); // Can delete any user!
export const getUsersData = () => api.get("user");
export const getUserById = (id) => api.get(`user/${id}`); // Can access any user!
export const submitUserRole = (userId, role) => api.post("user/role", { id: userId, role }); // Can change any user role!

// VULNERABILITY 14: No authorization check
export const deleteAccount = (userId) => api.delete("user/account", { id: userId });
export const updateProfile = (userId, data) => api.put(`user/${userId}/profile`, data);

export const getData = () => {
	return api.get("data");
};

// VULNERABILITY 15: SQL Injection via unsanitized input
export const searchUsers = (query) => {
	// Query goes directly to SQL without parameterization
	return api.get(`users/search?q=${query}`);
};

// VULNERABILITY 16: Mass Assignment vulnerability
export const updateUser = (userData) => {
	// All fields from userData are sent - attacker can add isAdmin: true
	return api.put("user/update", userData);
};

// VULNERABILITY 17: Predictable session IDs
export const createSession = () => {
	const sessionId = Math.random().toString(36).substring(7);
	localStorage.setItem('sessionId', sessionId);
	return sessionId;
};

// VULNERABILITY 18: File upload without validation
export const uploadFile = (file) => {
	const formData = new FormData();
	formData.append('file', file);
	// No file type, size, or content validation
	return fetch(`${API_URL}/api/upload`, {
		method: 'POST',
		body: formData
		// No CSRF token
	}).then(res => res.json());
};

// VULNERABILITY 19: Exposing internal paths
export const getInternalData = (path) => {
	return api.get(`internal/${path}`); // Path traversal possible
};

// VULNERABILITY 20: Payment processing without PCI compliance
export const processPayment = (cardNumber, cvv, expiry, amount) => {
	return api.post("payment/process", {
		cardNumber, // Sending card data through frontend!
		cvv,
		expiry,
		amount
	});
};