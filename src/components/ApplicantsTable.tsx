"use client";
import React, { useState } from 'react';
import { apiClient } from '@/utils/api';
import { FiEye, FiCheck, FiX, FiMail, FiSearch, FiFilter, FiFileText, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import SkillRadarChart from './SkillRadarChart';
import { notify } from './NotificationCenter';

interface Applicant {
    id: number;
    applicant_name: string;
    job_title: string;
    status: string;
    match_score?: number;
    shared_skills: string;
    applicant_skills?: string;
    applied_at: string;
    job_required_skills?: string;
    resume?: string;
}

export default function ApplicantsTable({
    applicants,
    onStatusUpdate
}: {
    applicants: Applicant[],
    onStatusUpdate: () => void
}) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedSkill, setSelectedSkill] = useState('all');
    const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
    const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);

    const handleUpdateStatus = async (id: number, status: string) => {
        try {
            await apiClient.patch(`/applications/${id}/`, { status });
            toast.success(`Status updated to ${status}`);

            const app = applicants.find(a => a.id === id);
            if (app) {
                notify(
                    'Application Updated',
                    `${app.applicant_name}'s application for ${app.job_title} is now ${status}.`,
                    status === 'shortlisted' ? 'success' : status === 'rejected' ? 'error' : 'info'
                );
            }

            onStatusUpdate();
        } catch (error) {
            console.error("Failed to update status", error);
            toast.error("Failed to update status");
        }
    };

    // Extract all unique skills from all applicants' profiles
    const allSkills = Array.from(new Set(
        applicants.flatMap(app => (app.applicant_skills || "").split(',').map(s => s.trim().toLowerCase())).filter(Boolean)
    )).sort();

    const filteredApplicants = [...applicants].filter(app => {
        const matchesSearch =
            app.applicant_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (app.applicant_skills || "").toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || app.status.toLowerCase() === statusFilter.toLowerCase();

        const candidateSkills = (app.applicant_skills || "").toLowerCase();
        const matchesSkill = selectedSkill === 'all' || candidateSkills.includes(selectedSkill.toLowerCase());
        const matchesScore = (app.match_score ?? 0) >= minScoreFilter;

        return matchesSearch && matchesStatus && matchesSkill && matchesScore;
    }).sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0));

    const handleDeleteApplication = async (id: number) => {
        if (!window.confirm('Are you sure you want to delete this application? This action cannot be undone.')) {
            return;
        }

        try {
            await apiClient.delete(`/applications/${id}/`);
            toast.success("Application deleted successfully");
            onStatusUpdate();
        } catch (error) {
            console.error("Failed to delete application", error);
            toast.error("Failed to delete application");
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden mb-12">
            <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 justify-between items-center">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Recent Applicants</h2>
                <div className="flex flex-wrap gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-48">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border-none text-sm placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="bg-slate-50 dark:bg-slate-900 rounded-xl px-4 py-2 text-sm border-none focus:ring-2 focus:ring-indigo-500"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="rejected">Rejected</option>
                    </select>
                    <select
                        className="bg-slate-50 dark:bg-slate-900 rounded-xl px-4 py-2 text-sm border-none focus:ring-2 focus:ring-indigo-500 capitalize"
                        value={selectedSkill}
                        onChange={(e) => setSelectedSkill(e.target.value)}
                    >
                        <option value="all">All Skills</option>
                        {allSkills.map(skill => (
                            <option key={skill} value={skill}>{skill}</option>
                        ))}
                    </select>
                    <select
                        className="bg-slate-50 dark:bg-slate-900 rounded-xl px-4 py-2 text-sm border-none focus:ring-2 focus:ring-indigo-500"
                        value={minScoreFilter}
                        onChange={(e) => setMinScoreFilter(Number(e.target.value))}
                    >
                        <option value={0}>All Scores</option>
                        <option value={50}>Score &gt; 50</option>
                        <option value={70}>Score &gt; 70</option>
                        <option value={90}>Score &gt; 90</option>
                    </select>
                    {(searchTerm || statusFilter !== 'all' || selectedSkill !== 'all' || minScoreFilter !== 0) && (
                        <button
                            onClick={() => { setSearchTerm(''); setStatusFilter('all'); setSelectedSkill('all'); setMinScoreFilter(0); }}
                            className="text-xs text-indigo-600 font-bold hover:underline"
                        >
                            Clear Filters
                        </button>
                    )}
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900/50">
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Candidate</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Job</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Score</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Matches</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredApplicants.map((app) => (
                            <tr key={app.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-900 dark:text-white capitalize">{app.applicant_name}</div>
                                    <div className="text-[10px] text-slate-500 truncate max-w-[150px]" title={app.applicant_skills || 'No skills listed'}>
                                        {app.applicant_skills || 'No skills listed'}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-slate-600 dark:text-slate-300 capitalize">{app.job_title}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-12 bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${(app.match_score ?? 0) >= 90 ? 'bg-emerald-500' :
                                                    (app.match_score ?? 0) >= 70 ? 'bg-blue-500' :
                                                        (app.match_score ?? 0) >= 50 ? 'bg-orange-500' :
                                                            'bg-red-500'
                                                    }`}
                                                style={{ width: `${Math.min(app.match_score ?? 0, 100)}%` }}
                                            />
                                        </div>
                                        <span className={`text-xs font-bold ${(app.match_score ?? 0) >= 90 ? 'text-emerald-600 dark:text-emerald-400' :
                                            (app.match_score ?? 0) >= 70 ? 'text-blue-600 dark:text-blue-400' :
                                                (app.match_score ?? 0) >= 50 ? 'text-orange-600 dark:text-orange-400' :
                                                    'text-red-500 dark:text-red-400'
                                            }`}>
                                            {Math.round(app.match_score ?? 0)}%
                                        </span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                                        {app.shared_skills ? app.shared_skills.split(',').filter(s => s.trim()).length : 0}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <select
                                        value={app.status}
                                        onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                                        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-transparent border border-current ${app.status === 'shortlisted' ? 'text-emerald-500' :
                                            app.status === 'rejected' ? 'text-red-500' :
                                                'text-indigo-500'
                                            }`}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="shortlisted">Shortlisted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-1">
                                        <button
                                            onClick={() => setSelectedApplicant(app)}
                                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                            title="View Details"
                                        >
                                            <FiEye className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleUpdateStatus(app.id, 'shortlisted')}
                                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                            title="Shortlist"
                                        >
                                            <FiCheck className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleUpdateStatus(app.id, 'rejected')}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                            title="Reject"
                                        >
                                            <FiX className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (app.resume) {
                                                    window.open(app.resume, '_blank');
                                                } else {
                                                    toast.error("No resume uploaded for this candidate.");
                                                }
                                            }}
                                            className={`p-2 rounded-lg transition-colors ${app.resume
                                                ? 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700'
                                                : 'text-slate-200 cursor-not-allowed'}`}
                                            title={app.resume ? "View Resume" : "No resume uploaded"}
                                            disabled={!app.resume}
                                        >
                                            <FiFileText className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteApplication(app.id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                            title="Delete Application"
                                        >
                                            <FiTrash2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => toast.success(`Email invitation sent to ${app.applicant_name}!`)}
                                            className="p-2 text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                                            title="Send Email"
                                        >
                                            <FiMail className="w-4 h-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filteredApplicants.length === 0 && (
                    <div className="text-center py-12 text-slate-500 italic">No applicants found matching your criteria.</div>
                )}
            </div>

            {/* Candidate Comparison Modal */}
            {selectedApplicant && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-300">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white capitalize">
                                    {selectedApplicant.applicant_name}
                                </h3>
                                <p className="text-sm text-slate-500">Applying for: {selectedApplicant.job_title}</p>
                            </div>
                            <button
                                onClick={() => setSelectedApplicant(null)}
                                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                            >
                                <FiX className="w-6 h-6 text-slate-400" />
                            </button>
                        </div>
                        <div className="p-8">
                            <div className="mb-8">
                                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Skill Match Analysis</h4>
                                <SkillRadarChart
                                    requiredSkills={selectedApplicant.job_required_skills || ""}
                                    sharedSkills={selectedApplicant.shared_skills || ""}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-1">Match Score</p>
                                    <p className={`text-2xl font-bold ${(selectedApplicant.match_score ?? 0) >= 90 ? 'text-emerald-600 dark:text-emerald-500' :
                                        (selectedApplicant.match_score ?? 0) >= 70 ? 'text-blue-600 dark:text-blue-500' :
                                            (selectedApplicant.match_score ?? 0) >= 50 ? 'text-orange-600 dark:text-orange-500' :
                                                'text-red-500 dark:text-red-500'
                                        }`}>
                                        {Math.round(selectedApplicant.match_score ?? 0)}%
                                    </p>
                                </div>
                                <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl">
                                    <p className="text-xs font-bold text-slate-400 uppercase mb-2">Update Status</p>
                                    <select
                                        value={selectedApplicant.status}
                                        onChange={(e) => handleUpdateStatus(selectedApplicant.id, e.target.value)}
                                        className={`w-full px-3 py-2 rounded-xl text-sm font-bold uppercase tracking-wider bg-white dark:bg-slate-800 border-2 ${selectedApplicant.status === 'shortlisted' ? 'border-emerald-500 text-emerald-500' :
                                            selectedApplicant.status === 'rejected' ? 'border-red-500 text-red-500' :
                                                'border-indigo-500 text-indigo-500'
                                            }`}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="shortlisted">Shortlisted</option>
                                        <option value="rejected">Rejected</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3">
                            <button
                                onClick={() => setSelectedApplicant(null)}
                                className="px-6 py-2 text-sm font-bold text-slate-600 hover:text-slate-800 transition-colors"
                            >
                                Close
                            </button>
                            <button
                                onClick={() => {
                                    if (selectedApplicant.resume) {
                                        window.open(selectedApplicant.resume, '_blank');
                                    } else {
                                        toast.error("No resume uploaded for this candidate.");
                                    }
                                }}
                                className={`px-6 py-2 text-sm font-bold rounded-xl transition-all duration-200 ${selectedApplicant.resume
                                    ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/30'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                    }`}
                            >
                                View Full Resume
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
