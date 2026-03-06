"use client";
import React, { useState, useEffect } from 'react';
import { apiClient } from '@/utils/api';
import { useRouter } from 'next/navigation';
import { FiSave, FiX } from 'react-icons/fi';

interface JobFormProps {
    initialData?: any;
    isEditing?: boolean;
}

export default function JobForm({ initialData, isEditing = false }: JobFormProps) {
    const router = useRouter();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        requirements: '',
        location: '',
        salary_range: '',
        job_type: 'full_time',
        status: 'open',
        deadline: '',
        is_active: true
    });
    const [skillInput, setSkillInput] = useState('');
    const [skillsList, setSkillsList] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                deadline: initialData.deadline || '',
            });
            if (initialData.required_skills) {
                const parsedSkills = initialData.required_skills
                    .split(',')
                    .map((s: string) => s.trim())
                    .filter(Boolean);
                setSkillsList(parsedSkills);
            }
        }
    }, [initialData]);

    const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const newSkill = skillInput.trim();
            if (newSkill && !skillsList.includes(newSkill)) {
                setSkillsList([...skillsList, newSkill]);
            }
            setSkillInput('');
        }
    };

    const handleRemoveSkill = (skillToRemove: string) => {
        setSkillsList(skillsList.filter(skill => skill !== skillToRemove));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Ensure status and is_active are synced
            const submitData = {
                ...formData,
                is_active: formData.status === 'open',
                required_skills: skillsList.join(', ')
            };

            if (isEditing && initialData?.id) {
                await apiClient.put(`/jobs/${initialData.id}/`, submitData);
            } else {
                await apiClient.post('/jobs/', submitData);
            }
            router.push('/hr/jobs');
        } catch (err) {
            console.error("Failed to save job", err);
            setError('Failed to save job posting.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 bg-white dark:bg-slate-800 p-8 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm max-w-3xl">
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm">
                    {error}
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Job Title</label>
                <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-modern"
                    required
                    placeholder="e.g. Senior Frontend Developer"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Location</label>
                    <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        className="input-modern"
                        placeholder="e.g. Remote, or New York, NY"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Salary Range</label>
                    <input
                        type="text"
                        value={formData.salary_range}
                        onChange={(e) => setFormData({ ...formData, salary_range: e.target.value })}
                        className="input-modern"
                        placeholder="e.g. $120k - $150k"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Job Type</label>
                    <select
                        value={formData.job_type}
                        onChange={(e) => setFormData({ ...formData, job_type: e.target.value })}
                        className="input-modern"
                    >
                        <option value="full_time">Full Time</option>
                        <option value="part_time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Status</label>
                    <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value, is_active: e.target.value === 'open' })}
                        className="input-modern"
                    >
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Application Deadline</label>
                    <input
                        type="date"
                        value={formData.deadline}
                        onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                        className="input-modern"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Description</label>
                <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-modern h-32 resize-none"
                    required
                    placeholder="Describe the role responsibilities..."
                />
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Required Skills</label>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-2 flex flex-wrap gap-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all">
                    {skillsList.map((skill, index) => (
                        <span key={index} className="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full text-sm font-medium">
                            {skill}
                            <button type="button" onClick={() => handleRemoveSkill(skill)} className="hover:text-indigo-900 dark:hover:text-indigo-200 focus:outline-none">
                                <FiX />
                            </button>
                        </span>
                    ))}
                    <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={handleAddSkill}
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm p-1 min-w-[120px] dark:text-white placeholder:text-slate-400"
                        placeholder={skillsList.length === 0 ? "Type a skill and press Enter..." : "Add another skill..."}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2">Requirements</label>
                <textarea
                    value={formData.requirements}
                    onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                    className="input-modern h-32 resize-none"
                    required
                    placeholder="List the required skills and experience..."
                />
            </div>

            <div className="pt-4 flex justify-end gap-4">
                <button
                    type="button"
                    onClick={() => router.back()}
                    className="btn-secondary"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary flex items-center gap-2"
                >
                    {loading ? 'Saving...' : (
                        <>
                            <FiSave /> {isEditing ? 'Update Job' : 'Post Job'}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
