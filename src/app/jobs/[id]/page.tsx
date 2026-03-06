"use client";
import React, { useEffect, useState, use } from 'react';
import { apiClient } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiMapPin, FiClock, FiBriefcase, FiDollarSign, FiCheck, FiX, FiAlertCircle, FiUpload, FiArrowRight } from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

interface JobPosting {
    id: number;
    title: string;
    description: string;
    requirements: string;
    location: string;
    salary_range: string;
    required_skills: string;
    is_active: boolean;
    created_at: string;
    recruiter_name?: string;
}

export default function JobDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user } = useAuth();
    const router = useRouter();
    const [job, setJob] = useState<JobPosting | null>(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [hasApplied, setHasApplied] = useState(false);

    useEffect(() => {
        const fetchJobAndStatus = async () => {
            try {
                const [jobData, appsData] = await Promise.all([
                    apiClient.get<JobPosting>(`/jobs/${id}/`, { skipAuth: true }),
                    user ? apiClient.get<any[]>('/applications/') : Promise.resolve([])
                ]);

                setJob(jobData);
                if (user && Array.isArray(appsData)) {
                    const existingApp = appsData.find((a: any) => a.job === jobData.id);
                    if (existingApp) setHasApplied(true);
                }
            } catch (error) {
                console.error("Failed to fetch job", error);
                toast.error("Failed to load job details");
            } finally {
                setLoading(false);
            }
        };
        fetchJobAndStatus();
    }, [id, user]);

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [useExistingResume, setUseExistingResume] = useState(false);

    useEffect(() => {
        if (user?.resume) {
            setUseExistingResume(true);
        }
    }, [user]);

    const handleApply = async () => {
        if (!user) {
            router.push('/login');
            return;
        }

        if (!selectedFile && !useExistingResume) {
            toast.error("Please provide your resume to apply.");
            return;
        }

        setApplying(true);
        try {
            const formData = new FormData();
            formData.append('job', id);

            if (selectedFile) {
                formData.append('resume', selectedFile);
            } else if (useExistingResume && user.resume) {
                // The backend expects a file. If we want to reuse the existing resume, 
                // we can either have the backend handle it if we send a 'current_resume: true' flag,
                // or we could try to fetch the file and append it.
                // However, a better way is to update the backend to allow reusing the profile resume.
                formData.append('use_profile_resume', 'true');
            }

            await apiClient.post('/applications/', formData);
            setHasApplied(true);
            toast.success("Application submitted successfully!");
        } catch (error: any) {
            console.error("Failed to apply", error);
            const message = error.message.includes("unique_together")
                ? "You have already applied for this job"
                : "Failed to submit application";
            toast.error(message);
        } finally {
            setApplying(false);
        }
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
        </div>
    );

    if (!job) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <FiAlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-900">Job not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-indigo-600 hover:underline">Go back</button>
            </div>
        </div>
    );

    const requiredSkills = (job.required_skills || "").split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const userSkills = (user?.role === 'job_seeker' ? (user as any).skills || "" : "").split(',').map((s: string) => s.trim().toLowerCase()).filter(Boolean);
    const missingSkills = requiredSkills.filter(s => !userSkills.includes(s));

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20 pt-24">
            <Toaster position="top-right" />
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="glass-card p-8 rounded-3xl mb-8">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                        <div className="flex-1">
                            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">{job.title}</h1>
                            <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-6">
                                <span className="flex items-center gap-1.5"><FiBriefcase /> {job.recruiter_name || 'HireNest'}</span>
                                <span className="flex items-center gap-1.5"><FiMapPin /> {job.location || 'Remote'}</span>
                                <span className="flex items-center gap-1.5"><FiDollarSign /> {job.salary_range || 'Competitive'}</span>
                                <span className="flex items-center gap-1.5"><FiClock /> {new Date(job.created_at).toLocaleDateString()}</span>
                            </div>
                        </div>
                        {user?.role !== 'hr' && !hasApplied && (
                            <div className="flex flex-col gap-4 w-full md:w-80 mt-4 md:mt-0">
                                {user?.resume && (
                                    <div className={`p-4 rounded-xl border-2 transition-all ${useExistingResume ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800' : 'bg-white border-slate-100 dark:bg-slate-900 dark:border-slate-800'}`}>
                                        <label className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={useExistingResume}
                                                onChange={(e) => {
                                                    setUseExistingResume(e.target.checked);
                                                    if (e.target.checked) setSelectedFile(null);
                                                }}
                                                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">Use existing resume</p>
                                                <p className="text-xs text-slate-500 truncate">{user.resume.split('/').pop()}</p>
                                            </div>
                                        </label>
                                    </div>
                                )}

                                {!useExistingResume ? (
                                    <label className="flex flex-col items-center justify-center w-full px-4 py-3 bg-white dark:bg-slate-900 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl cursor-pointer hover:border-indigo-500 transition-colors group">
                                        <div className="flex items-center gap-2 text-sm text-slate-500 group-hover:text-indigo-600">
                                            <FiUpload className="w-4 h-4" />
                                            <span className="truncate max-w-[180px] font-medium">
                                                {selectedFile ? selectedFile.name : 'Select Resume (PDF/Doc)'}
                                            </span>
                                        </div>
                                        <input
                                            type="file"
                                            className="hidden"
                                            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                                            accept=".pdf,.doc,.docx"
                                        />
                                    </label>
                                ) : (
                                    <div className="text-xs text-center text-slate-500 px-2 italic">
                                        You are applying with your saved profile resume.
                                        <button onClick={() => setUseExistingResume(false)} className="text-indigo-600 ml-1 hover:underline font-medium">Change file</button>
                                    </div>
                                )}

                                <button
                                    onClick={handleApply}
                                    disabled={applying || (!selectedFile && !useExistingResume)}
                                    className={`px-8 py-3 rounded-xl w-full shadow-lg transition-all font-bold ${applying || (!selectedFile && !useExistingResume)
                                        ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                                        : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98]'
                                        }`}
                                >
                                    {applying ? 'Submitting...' : 'Confirm Application'}
                                </button>
                            </div>
                        )}
                        {hasApplied && (
                            <div className="px-8 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center gap-3 font-bold">
                                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                                    <FiCheck className="w-5 h-5" />
                                </div>
                                Application Submitted
                            </div>
                        )}
                    </div>

                    <div className="h-px bg-slate-200 dark:bg-slate-800 my-8" />

                    <div className="grid md:grid-cols-3 gap-12">
                        <div className="md:col-span-2 space-y-8">
                            <section>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Description</h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{job.description}</p>
                            </section>
                            <section>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Requirements</h3>
                                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                            </section>
                        </div>

                        <div className="space-y-6">
                            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
                                <h4 className="font-bold mb-4 flex items-center gap-2">
                                    <FiCheck className="text-indigo-400" /> Required Skills
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                    {requiredSkills.length > 0 ? requiredSkills.map(skill => (
                                        <span key={skill} className="px-3 py-1 bg-white/10 rounded-lg text-xs font-medium capitalize">
                                            {skill}
                                        </span>
                                    )) : <span className="text-slate-400 text-sm italic">None listed</span>}
                                </div>
                            </div>

                            {user?.role === 'job_seeker' && (
                                <div className={`p-6 rounded-2xl border ${missingSkills.length === 0
                                    ? 'bg-emerald-50 border-emerald-100 text-emerald-900 dark:bg-emerald-950/20 dark:border-emerald-900/40'
                                    : 'bg-red-50 border-red-100 dark:bg-red-950/20 dark:border-red-900/40'}`}>

                                    <h4 className={`font-bold mb-4 flex items-center gap-2 ${missingSkills.length === 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                                        {missingSkills.length === 0 ? (
                                            <><FiCheck className="w-5 h-5" /> Perfect Match!</>
                                        ) : (
                                            <><FiAlertCircle className="w-5 h-5" /> Missing Skills</>
                                        )}
                                    </h4>

                                    <div className="flex flex-wrap gap-2">
                                        {missingSkills.length > 0 ? (
                                            <>
                                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-2 w-full">
                                                    HR requires these skills which are currently missing from your profile:
                                                </p>
                                                {missingSkills.map(skill => (
                                                    <span key={skill} className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-xs font-bold uppercase tracking-wider border border-red-200 dark:border-red-800">
                                                        {skill}
                                                    </span>
                                                ))}
                                                <div className="mt-4 pt-4 border-t border-red-200/30 w-full">
                                                    <Link href="/dashboard/profile" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 flex items-center gap-1">
                                                        Update profile skills <FiArrowRight className="w-4 h-4" />
                                                    </Link>
                                                </div>
                                            </>
                                        ) : (
                                            <p className="text-sm text-emerald-700 dark:text-emerald-400">
                                                You have all the required skills for this position! This significantly improves your match score.
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
