"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import storage, { User } from '@/utils/storage';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/utils/api';
import { authService } from '@/services/auth.service';

interface AuthContextType {
    user: User | null;
    siteBranding: { name: string; logo: string | null };
    login: (email: string, password: string) => Promise<User>;
    signup: (name: string, email: string, password: string, role: string) => Promise<User>;
    logout: () => void;
    updateUser: (user: User) => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [siteBranding, setSiteBranding] = useState({ name: 'Resume Screener', logo: null as string | null });
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchBranding = async () => {
            try {
                const data: any = await apiClient.get('/branding/', { skipAuth: true });
                if (data) {
                    setSiteBranding({ name: data.name, logo: data.logo });
                }
            } catch (error) {
                console.error("Failed to fetch branding:", error);
            }
        };
        fetchBranding();
    }, []);

    useEffect(() => {
        const initAuth = () => {
            const storedUser = storage.getUser();
            const token = storage.getToken();

            if (storedUser && token) {
                setUser(storedUser);
            }
            setLoading(false);
        };

        initAuth();
    }, []);

    const login = async (email: string, password: string): Promise<User> => {
        try {
            const user = await authService.login(email, password);

            storage.setUser(user);
            setUser(user);

            // Role based redirect
            if (user.role === 'hr') {
                router.push('/hr/dashboard');
            } else {
                router.push('/dashboard');
            }
            return user;
        } catch (error) {
            throw error;
        }
    };

    const signup = async (name: string, email: string, password: string, role: string): Promise<User> => {
        try {
            const user = await authService.register(name, email, password, role);

            storage.setUser(user);
            setUser(user);

            // Role based redirect
            if (user.role === 'hr') {
                router.push('/hr/dashboard');
            } else {
                router.push('/dashboard');
            }
            return user;
        } catch (error) {
            throw error;
        }
    };

    const logout = () => {
        authService.logout();
        setUser(null);
        router.push('/login');
    };

    const updateUser = (updatedUser: User) => {
        storage.setUser(updatedUser);
        setUser(updatedUser);
    };

    return (
        <AuthContext.Provider value={{ user, siteBranding, login, signup, logout, updateUser, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
