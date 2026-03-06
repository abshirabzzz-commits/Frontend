(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/utils/storage.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__,
    "storage",
    ()=>storage
]);
const STORAGE_KEYS = {
    USER: 'rs_user',
    TOKEN: 'rs_token',
    REFRESH_TOKEN: 'rs_refresh_token',
    RESUME: 'rs_resume',
    PROFILE: 'rs_profile',
    SKILLS: 'rs_skills'
};
const storage = {
    getToken: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            return localStorage.getItem(STORAGE_KEYS.TOKEN);
        }
        //TURBOPACK unreachable
        ;
    },
    setToken: (token)=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.setItem(STORAGE_KEYS.TOKEN, token);
        }
    },
    removeToken: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.removeItem(STORAGE_KEYS.TOKEN);
        }
    },
    getRefreshToken: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        }
        //TURBOPACK unreachable
        ;
    },
    setRefreshToken: (token)=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
        }
    },
    removeRefreshToken: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        }
    },
    getUser: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            const user = localStorage.getItem(STORAGE_KEYS.USER);
            return user ? JSON.parse(user) : null;
        }
        //TURBOPACK unreachable
        ;
    },
    setUser: (user)=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        }
    },
    removeUser: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.removeItem(STORAGE_KEYS.USER);
        }
    },
    removeResume: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.removeItem(STORAGE_KEYS.RESUME);
        }
    },
    // Generic helpers
    getItem: (key)=>{
        if ("TURBOPACK compile-time truthy", 1) {
            const item = localStorage.getItem(key);
            try {
                return item ? JSON.parse(item) : null;
            } catch  {
                return item;
            }
        }
        return null;
    },
    setItem: (key, value)=>{
        if ("TURBOPACK compile-time truthy", 1) {
            const val = typeof value === 'object' ? JSON.stringify(value) : value;
            localStorage.setItem(key, val);
        }
    },
    removeItem: (key)=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.removeItem(key);
        }
    },
    clearAuth: ()=>{
        if ("TURBOPACK compile-time truthy", 1) {
            localStorage.removeItem(STORAGE_KEYS.TOKEN);
            localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
            localStorage.removeItem(STORAGE_KEYS.USER);
        }
    }
};
const __TURBOPACK__default__export__ = storage;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/utils/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "API_BASE_URL",
    ()=>API_BASE_URL,
    "apiClient",
    ()=>apiClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/storage.ts [app-client] (ecmascript)");
;
const API_BASE_URL = 'http://localhost:8000/api';
const getHeaders = (skipAuth = false, isFormData = false)=>{
    const headers = {};
    if (!isFormData) {
        headers['Content-Type'] = 'application/json';
    }
    if (!skipAuth && ("TURBOPACK compile-time value", "object") !== 'undefined') {
        const token = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
    }
    return headers;
};
let refreshPromise = null;
const refreshAccessToken = async ()=>{
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async ()=>{
        const refreshToken = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].getRefreshToken();
        if (!refreshToken) return null;
        try {
            console.log(`[API] Refreshing token at ${API_BASE_URL}/token/refresh/ `);
            const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    refresh: refreshToken
                })
            });
            if (response.ok) {
                const { access, refresh } = await response.json();
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].setToken(access);
                if (refresh) __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].setRefreshToken(refresh);
                return access;
            }
            return null;
        } catch (error) {
            console.error("[API] Refresh failed:", error);
            return null;
        } finally{
            refreshPromise = null;
        }
    })();
    return refreshPromise;
};
const performRequest = async (endpoint, method, options, body)=>{
    const isFormData = body instanceof FormData;
    // Normalize endpoint to avoid missing or double slashes
    const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = `${API_BASE_URL}${normalizedEndpoint}`;
    const makeRequest = async ()=>{
        try {
            return await fetch(url, {
                method,
                headers: getHeaders(options?.skipAuth, isFormData),
                body: isFormData ? body : body ? JSON.stringify(body) : undefined
            });
        } catch (networkError) {
            console.error(`[API] Network error fetching ${url}:`, networkError);
            throw new Error(`Connection to backend failed at ${url}. ${networkError}`);
        }
    };
    let response = await makeRequest();
    // 401 Handling (Token Expired)
    if (response.status === 401 && !options?.skipAuth) {
        let errorData = null;
        try {
            const clonedResponse = response.clone();
            errorData = await clonedResponse.json();
        } catch (e) {}
        const message = (errorData?.detail || errorData?.messages?.[0]?.message || "").toLowerCase();
        if (message.includes('expired') || errorData?.code === 'token_not_valid') {
            console.log(`[API] Token expired on ${normalizedEndpoint}. Attempting recovery...`);
            const newToken = await refreshAccessToken();
            if (newToken) {
                console.log(`[API] Recovery successful. Retrying ${normalizedEndpoint}...`);
                response = await makeRequest();
            } else {
                console.warn("[API] Recovery failed. Redirecting to login...");
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].clearAuth();
                if (("TURBOPACK compile-time value", "object") !== 'undefined' && !window.location.pathname.includes('/login')) {
                    window.location.href = '/login?expired=true';
                }
            }
        }
    }
    if (!response.ok) {
        let errorJson = null;
        try {
            const clonedResponse = response.clone();
            errorJson = await clonedResponse.json();
        } catch (e) {}
        const error = errorJson ? JSON.stringify(errorJson) : `HTTP ${response.status}`;
        console.error(`[API] Request failed: ${method} ${normalizedEndpoint} -> ${error}`);
        throw new Error(error);
    }
    if (response.status === 204) return {};
    return await response.json();
};
const apiClient = {
    get: (endpoint, options)=>performRequest(endpoint, 'GET', options),
    post: (endpoint, body, options)=>performRequest(endpoint, 'POST', options, body),
    put: (endpoint, body, options)=>performRequest(endpoint, 'PUT', options, body),
    patch: (endpoint, body, options)=>performRequest(endpoint, 'PATCH', options, body),
    delete: (endpoint, options)=>performRequest(endpoint, 'DELETE', options)
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/context/AuthContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthProvider",
    ()=>AuthProvider,
    "useAuth",
    ()=>useAuth
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/storage.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const AuthContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
const AuthProvider = ({ children })=>{
    _s();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AuthProvider.useEffect": ()=>{
            const initAuth = {
                "AuthProvider.useEffect.initAuth": ()=>{
                    const storedUser = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].getUser();
                    const token = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].getToken();
                    if (storedUser && token) {
                        setUser(storedUser);
                    }
                    setLoading(false);
                }
            }["AuthProvider.useEffect.initAuth"];
            initAuth();
        }
    }["AuthProvider.useEffect"], []);
    const fetchUserProfile = async ()=>{
        try {
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].get('/me/');
            return {
                id: '1',
                name: response.username,
                email: response.email,
                role: response.role,
                skills: response.skills
            };
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            throw error;
        }
    };
    const login = async (email, password)=>{
        try {
            const response = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post('/token/', {
                username: email,
                password
            });
            const { access, refresh } = response;
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].setToken(access);
            if (refresh) {
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].setRefreshToken(refresh);
            }
            // Fetch user details including role
            const user = await fetchUserProfile();
            __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].setUser(user);
            setUser(user);
            // Role based redirect
            if (user.role === 'hr') {
                router.push('/hr/dashboard');
            } else {
                router.push('/dashboard');
            }
            return user;
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };
    const signup = async (name, email, password, role)=>{
        try {
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["apiClient"].post('/register/', {
                username: email,
                password,
                email,
                role
            });
            // Auto login after signup
            return login(email, password);
        } catch (error) {
            console.error("Signup failed", error);
            throw error;
        }
    };
    const logout = ()=>{
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].clearAuth();
        setUser(null);
        router.push('/login');
    };
    const updateUser = (updatedUser)=>{
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$storage$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].setUser(updatedUser);
        setUser(updatedUser);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(AuthContext.Provider, {
        value: {
            user,
            login,
            signup,
            logout,
            updateUser,
            loading
        },
        children: !loading && children
    }, void 0, false, {
        fileName: "[project]/src/context/AuthContext.tsx",
        lineNumber: 104,
        columnNumber: 9
    }, ("TURBOPACK compile-time value", void 0));
};
_s(AuthProvider, "J17Kp8z+0ojgAqGoY5o3BCjwWms=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = AuthProvider;
const useAuth = ()=>{
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
_s1(useAuth, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "AuthProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_edeb361c._.js.map