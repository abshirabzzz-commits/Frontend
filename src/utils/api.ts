import storage from './storage';

export const API_BASE_URL = 'http://localhost:8000/api';

export interface ApiResponse<T = any> {
    data: T;
    message?: string;
    error?: string;
}

export class ApiError extends Error {
    status: number;
    data: any;

    constructor(message: string, status: number, data: any) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

const getHeaders = (skipAuth: boolean = false, isFormData: boolean = false) => {
    const headers: HeadersInit = {};
    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }
    if (!skipAuth && typeof window !== 'undefined') {
        const token = storage.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }
    return headers;
};

export const getFileUrl = (path: string | null | undefined): string | null => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `http://localhost:8000${cleanPath}`;
};

export interface RequestOptions {
    skipAuth?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async (): Promise<string | null> => {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
        const refreshToken = storage.getRefreshToken();
        if (!refreshToken) return null;

        try {
            console.log(`[API] Refreshing token at ${API_BASE_URL}/token/refresh/ `);
            const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refresh: refreshToken }),
            });

            if (response.ok) {
                const { access, refresh } = await response.json();
                storage.setToken(access);
                if (refresh) storage.setRefreshToken(refresh);
                return access;
            }
            return null;
        } catch (error) {
            console.error("[API] Refresh failed:", error);
            return null;
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
};

const performRequest = async <T>(endpoint: string, method: string, options?: RequestOptions, body?: any): Promise<T> => {
    const isFormData = body instanceof FormData;
    // Normalize endpoint to avoid missing or double slashes
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;

    const url = `${API_BASE_URL}${normalizedEndpoint}`;

    const makeRequest = async () => {
        try {
            return await fetch(url, {
                method,
                headers: getHeaders(options?.skipAuth, isFormData),
                body: isFormData ? body : (body ? JSON.stringify(body) : undefined),
            });
        } catch (networkError) {
            console.error(`[API] Network error fetching ${url}:`, networkError);
            throw new Error(`Connection to backend failed at ${url}. ${networkError}`);
        }
    };

    let response = await makeRequest();

    // 401 Handling (Token Expired)
    if (response.status === 401 && !options?.skipAuth) {
        let errorData: any = null;
        try {
            const clonedResponse = response.clone();
            errorData = await clonedResponse.json();
        } catch (e) { }

        const message = (errorData?.detail || errorData?.messages?.[0]?.message || "").toLowerCase();
        if (message.includes('expired') || errorData?.code === 'token_not_valid') {
            console.log(`[API] Token expired on ${normalizedEndpoint}. Attempting recovery...`);
            const newToken = await refreshAccessToken();
            if (newToken) {
                console.log(`[API] Recovery successful. Retrying ${normalizedEndpoint}...`);
                response = await makeRequest();
            } else {
                console.warn("[API] Recovery failed. Redirecting to login...");
                storage.clearAuth();
                if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
                    window.location.href = '/login?expired=true';
                }
            }
        }
    }

    if (!response.ok) {
        let errorData: any = null;
        try {
            const clonedResponse = response.clone();
            errorData = await clonedResponse.json();
        } catch (e) { }

        const errorMsg = errorData ? (typeof errorData === 'string' ? errorData : JSON.stringify(errorData)) : `HTTP ${response.status}`;

        // Only log 5xx or network errors to the console to avoid cluttering with 4xx validation/auth errors
        if (response.status >= 500) {
            console.error(`[API] Server error: ${method} ${normalizedEndpoint} -> ${errorMsg}`);
        } else if (response.status !== 401 && response.status !== 400 && response.status !== 403) {
            // Log other non-auth 4xx errors if needed for debugging
            console.warn(`[API] Request issue: ${method} ${normalizedEndpoint} -> ${errorMsg}`);
        }

        throw new ApiError(errorMsg, response.status, errorData);
    }

    if (response.status === 204) return {} as T;
    return await response.json();
};

export const apiClient = {
    get: <T>(endpoint: string, options?: RequestOptions) =>
        performRequest<T>(endpoint, 'GET', options),

    post: <T>(endpoint: string, body: any, options?: RequestOptions) =>
        performRequest<T>(endpoint, 'POST', options, body),

    put: <T>(endpoint: string, body: any, options?: RequestOptions) =>
        performRequest<T>(endpoint, 'PUT', options, body),

    patch: <T>(endpoint: string, body: any, options?: RequestOptions) =>
        performRequest<T>(endpoint, 'PATCH', options, body),

    delete: <T>(endpoint: string, options?: RequestOptions) =>
        performRequest<T>(endpoint, 'DELETE', options),
};
