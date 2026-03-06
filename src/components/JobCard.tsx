import React from 'react';
import { FiMapPin, FiClock, FiBriefcase, FiDollarSign, FiArrowRight } from 'react-icons/fi';
import Link from 'next/link';

interface JobPosting {
    id: number;
    title: string;
    description: string;
    location: string;
    salary_range: string;
    job_type: string;
    status: string;
    deadline?: string;
    employment_type?: string;
    created_at: string;
    recruiter_name?: string;
    company_name?: string;
    company_logo?: string;
}

interface JobCardProps {
    job: JobPosting;
}

export default function JobCard({ job }: JobCardProps) {
    const timeAgo = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + " years ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + " months ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + " days ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + " hours ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " minutes ago";
        return "Just now";
    };

    return (
        <div className="group glass-card p-6 rounded-2xl flex flex-col md:flex-row gap-6 hover:border-indigo-500/30 transition-all duration-300">
            <div className="flex-1">
                <div className="flex items-start justify-between mb-2">
                    <div className="flex gap-4">
                        {job.company_logo && (
                            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-1 border border-slate-100 dark:border-slate-800 shadow-sm mt-1">
                                <img src={job.company_logo} alt={job.company_name} className="w-full h-full object-contain" />
                            </div>
                        )}
                        <div>
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {job.title}
                            </h3>
                            <p className="text-sm text-slate-500 font-medium">
                                {job.recruiter_name || 'Partner Recruiter'} {job.company_name && `• ${job.company_name}`}
                            </p>
                        </div>
                    </div>
                    <span className="bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 px-3 py-1 rounded-full text-xs font-medium border border-indigo-100 dark:border-indigo-800 capitalize">
                        {job.job_type?.replace('_', ' ') || 'Full Time'}
                    </span>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400 my-4">
                    <div className="flex items-center gap-1.5">
                        <FiMapPin className="text-slate-400" />
                        {job.location || 'Remote'}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <FiDollarSign className="text-slate-400" />
                        {job.salary_range || 'Competitive'}
                    </div>
                    <div className="flex items-center gap-1.5">
                        <FiClock className="text-slate-400" />
                        {timeAgo(job.created_at)}
                    </div>
                    {job.deadline && (
                        <div className="flex items-center gap-1.5 text-red-500 font-medium">
                            <FiClock className="text-red-400" />
                            Deadline: {new Date(job.deadline).toLocaleDateString()}
                        </div>
                    )}
                </div>

                <p className="text-slate-600 dark:text-slate-300 line-clamp-2 text-sm leading-relaxed">
                    {job.description}
                </p>
            </div>

            <div className="flex flex-col justify-between items-end gap-4 min-w-[140px]">
                <Link
                    href={`/jobs/${job.id}`}
                    className="w-full btn-secondary py-2 px-4 text-sm flex items-center justify-center gap-2"
                >
                    View Details
                    <FiArrowRight />
                </Link>
                <button className="text-sm font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                    Save Job
                </button>
            </div>
        </div>
    );
}
