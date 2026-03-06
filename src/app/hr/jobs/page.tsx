"use client";
import React, { useEffect, useState } from 'react';
import { apiClient } from '@/utils/api';
import Link from 'next/link';
import { FiPlus, FiEdit2, FiTrash2, FiMapPin, FiDollarSign, FiUsers, FiBriefcase } from 'react-icons/fi';

interface JobPosting {
    id: number;
    title: string;
    description: string;
    location: string;
    salary_range: string;
    job_type: string;
    status: string;
    deadline?: string;
    is_active: boolean;
    created_at: string;
}

export default function JobsPage() {
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response: any = await apiClient.get('/jobs/');
            setJobs(response);
        } catch (error) {
            console.error("Failed to fetch jobs", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("Are you sure you want to delete this job posting?")) return;
        try {
            await apiClient.delete(`/jobs/${id}/`);
            setJobs(jobs.filter(job => job.id !== id));
        } catch (error) {
            console.error("Failed to delete job", error);
        }
    };

    if (loading) return <div>Loading jobs...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Job Postings</h1>
                <Link
                    href="/hr/jobs/new"
                    className="btn-primary flex items-center gap-2"
                >
                    <FiPlus />
                    Post New Job
                </Link>
            </div>

            {jobs.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-xl p-12 text-center border border-slate-200 dark:border-slate-700">
                    <p className="text-slate-500 mb-4">You haven't posted any jobs yet.</p>
                    <Link href="/hr/jobs/new" className="text-indigo-600 font-medium hover:underline">
                        Create your first job posting
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {jobs.map((job) => (
                        <div key={job.id} className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{job.title}</h3>
                                    <span className={`px-2 py-0.5 text-xs rounded-full ${job.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                                        {job.status === 'open' ? 'Active' : 'Closed'}
                                    </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                                    <div className="flex items-center gap-1">
                                        <FiMapPin /> {job.location || 'Remote'}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <FiDollarSign /> {job.salary_range || 'Not specified'}
                                    </div>
                                    <div className="flex items-center gap-1 capitalize">
                                        <FiBriefcase /> {job.job_type?.replace('_', ' ')}
                                    </div>
                                    {job.deadline && (
                                        <div className="text-red-500 font-medium">
                                            Deadline: {new Date(job.deadline).toLocaleDateString()}
                                        </div>
                                    )}
                                    <div>
                                        Posted {new Date(job.created_at).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/hr/jobs/${job.id}/applicants`}
                                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-2"
                                    title="View Applicants"
                                >
                                    <FiUsers />
                                    <span className="hidden sm:inline">Applicants</span>
                                </Link>
                                <Link
                                    href={`/hr/jobs/${job.id}`}
                                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                    title="Edit"
                                >
                                    <FiEdit2 />
                                </Link>
                                <button
                                    onClick={() => handleDelete(job.id)}
                                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                    title="Delete"
                                >
                                    <FiTrash2 />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
