"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import StrengthMeter from '@/components/StrengthMeter';
import storage, { Profile, Resume } from '@/utils/storage';
import { apiClient } from '@/utils/api';
import { FiBriefcase, FiAward, FiFileText, FiTrash2, FiTrendingUp, FiMapPin, FiDollarSign } from 'react-icons/fi';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function DashboardPage() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [skills, setSkills] = useState<string[]>([]);
    const [resume, setResume] = useState<Resume | null>(null);
    const [loading, setLoading] = useState(true);
    const [jobs, setJobs] = useState<any[]>([]);
    const [jobsLoading, setJobsLoading] = useState(true);

    useEffect(() => {
        setProfile(storage.getItem<Profile>('rs_profile'));
        setSkills(storage.getItem<string[]>('rs_skills') || []);
        setResume(storage.getItem<Resume>('rs_resume'));
        setLoading(false);
        fetchJobs();
    }, []);

    const fetchJobs = async () => {
        try {
            const data = await apiClient.get<any[]>('/seeker/recommendations/');
            setJobs(data);
        } catch (error) {
            console.error("Failed to fetch recommended jobs", error);
        } finally {
            setJobsLoading(false);
        }
    };

    const handleDeleteResume = () => {
        if (window.confirm('Are you sure you want to delete your resume?')) {
            storage.removeResume();
            setResume(null);
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-8 pt-6"
        >
            <motion.div variants={item} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h1 className="heading-lg mb-2">
                        Welcome back, {user?.fullName?.split(' ')[0] || user?.name?.split(' ')[0] || 'User'}! 👋
                    </h1>
                    <p className="text-slate-600 dark:text-slate-300 text-lg font-medium mt-1">
                        Here&apos;s what&apos;s happening with your job search today.
                    </p>
                </div>
                <div className="flex gap-3">
                    <Link href="/dashboard/upload" className="btn-primary flex items-center gap-2">
                        <FiFileText />
                        <span>Upload New Resume</span>
                    </Link>
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <motion.div variants={item} className="lg:col-span-2 space-y-8">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <FiBriefcase size={64} className="text-indigo-600 rotate-12" />
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                <FiBriefcase size={24} />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                                    {profile?.experience ? (profile.experience.match(/\d+/) ? profile.experience.match(/\d+/)?.[0] : '1+') : '0'}
                                </p>
                                <p className="text-sm font-medium text-slate-500">Years Experience</p>
                            </div>
                        </div>

                        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <FiAward size={64} className="text-violet-600 rotate-12" />
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-violet-100 dark:bg-violet-900/30 flex items-center justify-center text-violet-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                <FiAward size={24} />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                                    {skills.length}
                                </p>
                                <p className="text-sm font-medium text-slate-500">Skills Added</p>
                            </div>
                        </div>

                        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <FiTrendingUp size={64} className="text-emerald-600 rotate-12" />
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform duration-300">
                                <FiTrendingUp size={24} />
                            </div>
                            <div>
                                <p className="text-3xl font-bold text-slate-900 dark:text-white mb-1">
                                    Actively
                                </p>
                                <p className="text-sm font-medium text-slate-500">Job Seeking</p>
                            </div>
                        </div>
                    </div>

                    {/* Jobs Section */}
                    <div className="space-y-6">
                        <div className="flex justify-between items-center px-2">
                            <h2 className="heading-md">Recommended Jobs</h2>
                            <Link href="/jobs" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                                View All
                            </Link>
                        </div>

                        <div className="grid gap-4">
                            {jobsLoading ? (
                                [1, 2, 3].map(i => (
                                    <div key={i} className="h-40 bg-slate-100 dark:bg-slate-800/50 rounded-2xl animate-pulse border border-slate-200 dark:border-slate-700" />
                                ))
                            ) : jobs.length > 0 ? (
                                jobs.map(job => (
                                    <div key={job.id} className="group glass-card p-6 rounded-2xl flex flex-col sm:flex-row gap-5 hover:border-indigo-500/30 transition-all duration-300">
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between mb-2">
                                                <div>
                                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                                        {job.title}
                                                    </h3>
                                                    <p className="text-sm text-slate-500">{job.company_name || 'HireNest Partner'}</p>
                                                </div>
                                                <span className="bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-lg text-xs font-bold border border-indigo-100 dark:border-indigo-900/50">
                                                    {job.job_type?.replace('_', ' ') || 'Full Time'}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-4 text-xs text-slate-400 mt-4">
                                                <div className="flex items-center gap-1">
                                                    <FiMapPin /> {job.location || 'Remote'}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <FiDollarSign /> {job.salary_range || 'Competitive'}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-row sm:flex-col justify-between items-center sm:items-end border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-4 sm:pt-0 sm:pl-5">
                                            <Link
                                                href={`/jobs/${job.id}`}
                                                className="btn-secondary py-2 px-4 text-xs font-bold"
                                            >
                                                Details
                                            </Link>
                                            <p className="text-[10px] text-slate-400 mt-auto uppercase tracking-tighter font-bold">Posted recently</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-12 bg-slate-50/50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                                    <p className="text-slate-500 font-medium">No jobs available right now.</p>
                                </div>
                            )}
                        </div>
                    </div>

                </motion.div>

                <motion.div variants={item} className="space-y-8">
                    <StrengthMeter />

                    <div className="glass-panel p-6 rounded-3xl">
                        <h3 className="heading-md mb-6">Uploaded Resume</h3>
                        {resume ? (
                            <div className="p-5 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 relative group transition-all duration-300 hover:shadow-lg hover:border-indigo-100 dark:hover:border-indigo-900/50">
                                <div className="flex items-start gap-4 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-red-50 text-xl flex items-center justify-center shrink-0">
                                        📄
                                    </div>
                                    <div className="overflow-hidden">
                                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{resume.name}</p>
                                        <p className="text-xs text-slate-400 mt-1">Uploaded {new Date(resume.uploadDate).toLocaleDateString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 mt-3">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-semibold">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                        Ready
                                    </span>
                                </div>
                                <button
                                    onClick={handleDeleteResume}
                                    className="absolute top-4 right-4 text-slate-300 hover:text-red-500 transition-all bg-white dark:bg-slate-800 p-2 rounded-lg shadow-sm border border-slate-100 dark:border-slate-700 opacity-0 group-hover:opacity-100 hover:scale-110"
                                    title="Delete Resume"
                                >
                                    <FiTrash2 size={16} />
                                </button>
                            </div>
                        ) : (
                            <div className="text-center py-8 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl bg-slate-50/50 dark:bg-slate-800/20 group hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors cursor-pointer">
                                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center text-indigo-500 mx-auto mb-3 group-hover:scale-110 transition-transform">
                                    <FiFileText size={20} />
                                </div>
                                <p className="text-sm text-slate-500 mb-3">No resume uploaded</p>
                                <Link href="/dashboard/upload" className="text-indigo-600 dark:text-indigo-400 text-sm font-bold hover:underline">Upload now</Link>
                            </div>
                        )}
                    </div>

                    <div className="glass-panel p-6 rounded-3xl">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="heading-md">Top Skills</h3>
                            <Link href="/dashboard/profile" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1.5 rounded-full transition-colors">
                                Edit
                            </Link>
                        </div>

                        {skills.length > 0 ? (
                            <div className="flex flex-wrap gap-2.5">
                                {skills.slice(0, 10).map((skill) => (
                                    <span key={skill} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-default">
                                        {skill}
                                    </span>
                                ))}
                                {skills.length > 10 && (
                                    <span className="px-3 py-1.5 bg-slate-50 text-slate-400 rounded-lg text-xs font-medium">+{skills.length - 10} more</span>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-400 italic">No skills added yet.</p>
                        )}
                    </div>
                </motion.div>
            </div>
        </motion.div>
    );
}
