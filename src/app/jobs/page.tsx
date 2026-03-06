"use client";
import React, { useEffect, useState } from 'react';
import { apiClient } from '@/utils/api';
import Navbar from '@/components/Navbar';
import JobCard from '@/components/JobCard';
import { FiSearch, FiFilter } from 'react-icons/fi';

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
    recruiter_name?: string;
    company_name?: string;
    employment_type?: string;
}

export default function PublicJobsPage() {
    const [jobs, setJobs] = useState<JobPosting[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const response = await apiClient.get<JobPosting[]>('/jobs/', { skipAuth: true });
            // Filter client side for active just in case
            setJobs(response.filter((job) => job.is_active));
        } catch (error) {
            console.error("Failed to fetch jobs", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredJobs = jobs.filter(job =>
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
            {/* We might need a layout wrapper if not using global layout */}

            <div className="bg-slate-900 text-white pt-24 pb-12 px-4">
                <div className="container mx-auto text-center max-w-3xl">
                    <h1 className="text-4xl md:text-5xl font-bold font-display mb-6">
                        Find Your Next Dream Job
                    </h1>
                    <p className="text-lg text-slate-300 mb-8">
                        Browse thousands of job openings from top companies and startups.
                    </p>

                    <div className="bg-white/10 backdrop-blur-md p-2 rounded-2xl flex items-center border border-white/20 shadow-xl max-w-2xl mx-auto">
                        <FiSearch className="text-slate-400 ml-4 w-6 h-6" />
                        <input
                            type="text"
                            placeholder="Search by job title, company, or keywords..."
                            className="bg-transparent border-none text-white placeholder-slate-400 focus:ring-0 w-full px-4 text-lg"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button className="btn-primary py-3 px-8 rounded-xl font-medium">
                            Search
                        </button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 -mt-8 relative z-10">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Filters Sidebar (Placeholder) */}
                    <div className="hidden lg:block w-64 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 h-fit sticky top-24 shadow-sm">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white mb-6">
                            <FiFilter /> Filters
                        </div>
                        {/* Filter options would go here */}
                        <div className="space-y-4">
                            <div>
                                <h4 className="font-medium text-sm text-slate-900 dark:text-white mb-2">Job Type</h4>
                                <div className="space-y-2">
                                    {['Full Time', 'Part Time', 'Contract', 'Internship'].map(type => (
                                        <label key={type} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
                                            <input type="checkbox" className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                            {type}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Jobs List */}
                    <div className="flex-1 space-y-4">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                                {loading ? 'Loading jobs...' : `${filteredJobs.length} Jobs Found`}
                            </h2>
                            <span className="text-sm text-slate-500">Sorted by: <span className="font-medium text-slate-900 dark:text-white">Newest</span></span>
                        </div>

                        {loading ? (
                            <div className="grid gap-4">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="h-48 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
                                ))}
                            </div>
                        ) : filteredJobs.length === 0 ? (
                            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No jobs found</h3>
                                <p className="text-slate-500">Try adjusting your search terms.</p>
                            </div>
                        ) : (
                            <div className="grid gap-4">
                                {filteredJobs.map(job => (
                                    <JobCard key={job.id} job={job} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
