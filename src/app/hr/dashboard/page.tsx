"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/utils/api';
import { FiBriefcase, FiUsers, FiEye, FiPlus } from 'react-icons/fi';
import Link from 'next/link';
import ApplicantsTable from '@/components/ApplicantsTable';
import SkillAnalytics from '@/components/SkillAnalytics';
import NotificationCenter from '@/components/NotificationCenter';
import { Toaster } from 'react-hot-toast';

export default function HRDashboard() {
    const { user, siteBranding } = useAuth();
    const [jobs, setJobs] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        activeJobs: 0,
        totalApplicants: 0,
        views: 0
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [jobsData, appsData]: [any, any] = await Promise.all([
                apiClient.get('/jobs/'),
                apiClient.get('/applications/')
            ]);

            setJobs(jobsData);
            setApplications(appsData);

            setStats({
                activeJobs: jobsData.filter((job: any) => job.is_active).length,
                totalApplicants: appsData.length,
                views: appsData.reduce((acc: number, app: any) => acc + (app.match_score > 50 ? 1 : 0), 0) * 5 // Mocking views for now
            });
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold font-display text-slate-900 dark:text-white">
                        Welcome back, {user?.companyName || siteBranding.name}&apos;s HR
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        Here's what's happening with your job postings today.
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <NotificationCenter />
                    <Link
                        href="/hr/jobs/new"
                        className="btn-primary flex items-center gap-2"
                    >
                        <FiPlus />
                        Post New Job
                    </Link>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    icon={<FiBriefcase className="w-6 h-6 text-indigo-500" />}
                    label="Active Jobs"
                    value={stats.activeJobs.toString()}
                    trend="Updated just now"
                />
                <StatCard
                    icon={<FiUsers className="w-6 h-6 text-emerald-500" />}
                    label="Total Applicants"
                    value={stats.totalApplicants.toString()}
                    trend="0% vs last month"
                />
                <StatCard
                    icon={<FiEye className="w-6 h-6 text-blue-500" />}
                    label="Total Views"
                    value={stats.views.toString()}
                    trend="0% vs last week"
                />
            </div>

            {/* Analytics Section */}
            {!loading && applications.length > 0 && (
                <SkillAnalytics applications={applications} />
            )}

            {/* Applicants Table */}
            <ApplicantsTable
                applicants={applications}
                onStatusUpdate={fetchDashboardData}
            />

            {/* Recent Activity / Jobs List */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Active Job Postings</h2>
                    <Link href="/hr/jobs" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                        Manage All
                    </Link>
                </div>

                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : jobs.length === 0 ? (
                    <div className="text-center py-12 text-slate-500">
                        <p>No job postings yet.</p>
                        <Link href="/hr/jobs/new" className="text-indigo-600 hover:underline mt-2 inline-block">
                            Create your first job posting
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {jobs.slice(0, 5).map((job) => (
                            <div key={job.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/30 rounded-xl border border-slate-100 dark:border-slate-700">
                                <div>
                                    <h3 className="font-semibold text-slate-900 dark:text-white">{job.title}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {job.location} • {job.salary_range} • <span className="capitalize">{job.job_type?.replace('_', ' ')}</span>
                                    </p>
                                    {job.deadline && (
                                        <p className="text-xs text-red-500 dark:text-red-400 mt-1">
                                            Deadline: {new Date(job.deadline).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className={`px-2 py-1 text-xs rounded-full ${job.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                        {job.is_active ? 'Active' : 'Closed'}
                                    </span>
                                    <Link href={`/hr/jobs/${job.id}`} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                                        <FiBriefcase />
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, trend }: { icon: React.ReactNode; label: string; value: string; trend: string }) {
    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                    {icon}
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{value}</h3>
                </div>
            </div>
            <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                {trend}
            </p>
        </div>
    );
}
