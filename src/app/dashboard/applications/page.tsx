"use client";
import React, { useEffect, useState } from 'react';
import { apiClient } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import { FiBriefcase, FiClock, FiCheckCircle, FiXCircle, FiLoader, FiUpload } from 'react-icons/fi';
import { Toaster } from 'react-hot-toast';
import Link from 'next/link';
import clsx from 'clsx';

interface Application {
    id: number;
    job_title: string;
    status: string;
    match_score: number;
    applied_at: string;
    company_name?: string;
    company_logo?: string;
}

export default function JobStatusHistory() {
    const { user, siteBranding } = useAuth();
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const data = await apiClient.get<Application[]>('/applications/');
                setApplications(data);
            } catch (error) {
                console.error("Failed to fetch applications", error);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const getStatusInfo = (status: string) => {
        switch (status.toLowerCase()) {
            case 'shortlisted': return {
                label: 'Shortlisted',
                color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20',
                step: 3,
                icon: <FiCheckCircle className="w-5 h-5" />
            };
            case 'rejected': return {
                label: 'Rejected',
                color: 'text-red-500 bg-red-50 dark:bg-red-900/20',
                step: 3,
                icon: <FiXCircle className="w-5 h-5" />
            };
            default: return {
                label: 'In Review',
                color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-900/20',
                step: 2,
                icon: <FiClock className="w-5 h-5" />
            };
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center pt-20">
            <FiLoader className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pt-24 pb-12">
            <Toaster position="top-right" />
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="mb-12">
                    <h1 className="text-4xl font-bold text-slate-900 dark:text-white font-display tracking-tight mb-3">Job Status History</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-lg">Real-time tracking of your professional journey with {user?.companyName || siteBranding.name}.</p>
                </div>

                <div className="space-y-6">
                    {applications.length > 0 ? applications.map((app) => {
                        const status = getStatusInfo(app.status);
                        return (
                            <div key={app.id} className="glass-card group overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                                <div className="p-6 md:p-8">
                                    <div className="flex flex-col md:flex-row justify-between gap-8">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-4 mb-4">
                                                <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none bg-white p-1 border border-slate-100 dark:border-slate-800 overflow-hidden shrink-0">
                                                    {app.company_logo ? (
                                                        <img src={app.company_logo} alt={app.company_name || 'Company Logo'} className="w-full h-full object-contain" />
                                                    ) : (
                                                        <FiBriefcase className="w-7 h-7 text-indigo-100" />
                                                    )}
                                                </div>
                                                <div>
                                                    <h3 className="text-xl font-bold text-slate-900 dark:text-white capitalize group-hover:text-indigo-600 transition-colors uppercase tracking-tight">
                                                        {app.job_title}
                                                    </h3>
                                                    <p className="text-base text-slate-600 dark:text-slate-300 font-medium">
                                                        {app.company_name || 'HireNest Partner'}
                                                    </p>
                                                    <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
                                                        <span>Applied on {new Date(app.applied_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                        <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                                                        <span className="text-indigo-600 dark:text-indigo-400 font-bold">Score: {app.match_score.toFixed(0)}%</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status Timeline */}
                                            <div className="mt-8 relative h-16 flex items-center justify-between max-w-md">
                                                <div className="absolute h-1 bg-slate-100 dark:bg-slate-800 left-0 right-0 z-0 rounded-full" />
                                                <div
                                                    className="absolute h-1 bg-indigo-500 z-0 transition-all duration-1000 rounded-full"
                                                    style={{ width: status.step === 3 ? '100%' : '50%' }}
                                                />

                                                <div className="relative z-10 flex flex-col items-center">
                                                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center ring-4 ring-white dark:ring-slate-900 text-[10px] text-white font-bold">1</div>
                                                    <span className="text-[10px] font-bold text-slate-500 uppercase mt-2">Applied</span>
                                                </div>

                                                <div className="relative z-10 flex flex-col items-center">
                                                    <div className={clsx(
                                                        "w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-slate-900 text-[10px] font-bold transition-colors duration-500",
                                                        status.step >= 2 ? "bg-indigo-600 text-white" : "bg-slate-200 dark:bg-slate-700 text-slate-400"
                                                    )}>2</div>
                                                    <span className={clsx(
                                                        "text-[10px] font-bold uppercase mt-2 transition-colors",
                                                        status.step >= 2 ? "text-slate-700 dark:text-slate-300" : "text-slate-400"
                                                    )}>Under Review</span>
                                                </div>

                                                <div className="relative z-10 flex flex-col items-center">
                                                    <div className={clsx(
                                                        "w-6 h-6 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-slate-900 text-[10px] font-bold transition-colors duration-500",
                                                        status.step === 3 ? (app.status === 'shortlisted' ? "bg-emerald-500 text-white" : "bg-red-500 text-white") : "bg-slate-200 dark:bg-slate-700 text-slate-400"
                                                    )}>3</div>
                                                    <span className={clsx(
                                                        "text-[10px] font-bold uppercase mt-2 transition-colors",
                                                        status.step === 3 ? (app.status === 'shortlisted' ? "text-emerald-500" : "text-red-500") : "text-slate-400"
                                                    )}>Decision</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-end justify-center">
                                            <div className={clsx(
                                                "flex items-center gap-2 px-6 py-3 rounded-2xl font-bold uppercase tracking-widest text-sm shadow-sm transition-all group-hover:scale-105",
                                                status.color
                                            )}>
                                                {status.icon}
                                                {status.label}
                                            </div>
                                            <p className="text-[11px] text-slate-400 mt-3 font-medium italic">Latest update: Today</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="h-1.5 bg-slate-100 dark:bg-slate-800 w-full overflow-hidden">
                                    <div
                                        className={clsx(
                                            "h-full transition-all duration-1000",
                                            status.step === 3 ? (app.status === 'shortlisted' ? "bg-emerald-500" : "bg-red-500") : "bg-indigo-500"
                                        )}
                                        style={{ width: status.step === 1 ? '33.3%' : status.step === 2 ? '66.6%' : '100%' }}
                                    />
                                </div>
                            </div>
                        );
                    }) : (
                        <div className="text-center py-24 glass-card rounded-3xl border-dashed border-2 flex flex-col items-center">
                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900/50 rounded-full flex items-center justify-center mb-6">
                                <FiBriefcase className="w-10 h-10 text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Your journey hasn't started yet</h3>
                            <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-xs mx-auto">Apply to your dream jobs to see your statuses update in real-time here.</p>
                            <Link href="/jobs" className="mt-8 btn-primary px-8">Browse Open Positions</Link>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
