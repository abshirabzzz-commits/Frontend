const STORAGE_KEYS = {
    USER: 'rs_user',
    TOKEN: 'rs_token',
    REFRESH_TOKEN: 'rs_refresh_token',
    RESUME: 'rs_resume',
    PROFILE: 'rs_profile',
    SKILLS: 'rs_skills',
};

export interface User {
    id: string;
    name: string;
    email: string;
    fullName?: string;
    role: string;
    skills?: string;
    resume?: string;
    companyName?: string;
    companyLogo?: string;
    companyWebsite?: string;
    companyLocation?: string;
    education?: string;
    experience?: string;
    about?: string;
    phone?: string;
}

export interface Profile {
    fullName: string;
    email: string;
    phone: string;
    education: string;
    experience: string;
    about: string;
}

export interface Resume {
    name: string;
    size: number;
    uploadDate: string;
    status: string;
}

export const storage = {
    getToken: (): string | null => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(STORAGE_KEYS.TOKEN);
        }
        return null;
    },

    setToken: (token: string) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.TOKEN, token);
        }
    },

    removeToken: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEYS.TOKEN);
        }
    },

    getRefreshToken: (): string | null => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        }
        return null;
    },

    setRefreshToken: (token: string) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, token);
        }
    },

    removeRefreshToken: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        }
    },

    getUser: (): User | null => {
        if (typeof window !== 'undefined') {
            const user = localStorage.getItem(STORAGE_KEYS.USER);
            return user ? JSON.parse(user) : null;
        }
        return null;
    },

    setUser: (user: User) => {
        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
        }
    },

    removeUser: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEYS.USER);
        }
    },

    removeResume: () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(STORAGE_KEYS.RESUME);
        }
    },

    // Generic helpers
    getItem: <T>(key: string): T | null => {
        if (typeof window !== 'undefined') {
            const item = localStorage.getItem(key);
            try {
                return item ? JSON.parse(item) : null;
            } catch {
                return item as unknown as T;
            }
        }
        return null;
    },

    setItem: <T>(key: string, value: T) => {
        if (typeof window !== 'undefined') {
            const val = typeof value === 'object' ? JSON.stringify(value) : value;
            localStorage.setItem(key, val as string);
        }
    },

    removeItem: (key: string) => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem(key);
        }
    },

    clearAuth: () => {
        if (typeof window !== 'undefined') {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
        }
    }
};

export default storage;
