"use client";
import Link from "next/link";
import { FiUpload, FiFileText, FiZap, FiCheckCircle, FiArrowRight, FiLayout, FiShield, FiBarChart2 } from "react-icons/fi";

import { apiClient } from "@/utils/api";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import JobCard from "@/components/JobCard";

interface JobPosting {
    id: number;
    title: string;
    description: string;
    location: string;
    salary_range: string;
    is_active: boolean;
    created_at: string;
    recruiter_name?: string;
    company_name?: string;
    employment_type?: string;
}

export default function Home() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [featuredJobs, setFeaturedJobs] = useState<JobPosting[]>([]);

    useEffect(() => {
        if (!authLoading) {
            if (!user) {
                router.replace('/login');
            } else {
                if (user.role === 'hr') {
                    router.replace('/hr/dashboard');
                } else {
                    router.replace('/dashboard');
                }
            }
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        const fetchFeaturedJobs = async () => {
            try {
                const response = await apiClient.get<JobPosting[]>('/jobs/', { skipAuth: true });
                const active = response.filter((j) => j.is_active).slice(0, 3);
                setFeaturedJobs(active);
            } catch (error) {
                console.error("Failed to fetch featured jobs", error);
            }
        };
        fetchFeaturedJobs();
    }, []);

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <div className="w-12 h-12 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
            </div>
        );
    }

    // Return null while redirecting to avoid flashing the landing page
    return null;
}
