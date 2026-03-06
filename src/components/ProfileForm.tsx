"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import SkillTagInput from './SkillTagInput';
import storage, { Profile } from '@/utils/storage';
import { useAuth } from '@/context/AuthContext';
import { apiClient } from '@/utils/api';
import { FiSave, FiCheckCircle, FiUser, FiBriefcase, FiLayers, FiLoader } from 'react-icons/fi';

export default function ProfileForm() {
    const { user, updateUser } = useAuth();
    const [formData, setFormData] = useState<Profile>({
        fullName: '',
        email: '',
        phone: '',
        education: '',
        experience: '',
        about: '',
    });
    const [skills, setSkills] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const savedProfile = storage.getItem<Profile>('rs_profile');
        const savedSkills = storage.getItem<string[]>('rs_skills');

        if (savedProfile) setFormData(savedProfile);
        if (savedSkills) setSkills(savedSkills);

        if (user && !savedProfile) {
            setFormData(prev => ({ ...prev, fullName: user.name, email: user.email }));
        }
         
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setSuccess(false);

        try {
            // Sync with Backend
            const skillsStr = skills.join(', ');
            await apiClient.patch('/me/', {
                skills: skillsStr,
                full_name: formData.fullName,
                phone: formData.phone,
                education: formData.education,
                experience: formData.experience,
                about: formData.about
            });

            // Local Storage Sync (for legacy/offline support)
            storage.setItem('rs_profile', formData);
            storage.setItem('rs_skills', skills);

            // Update Auth Context if skills or name changed
            const hasNameChanged = user && user.name !== formData.fullName;
            const hasSkillsChanged = user && user.skills !== skillsStr;

            if (user && (hasNameChanged || hasSkillsChanged)) {
                updateUser({
                    ...user,
                    skills: skillsStr,
                    name: formData.fullName,
                    fullName: formData.fullName
                });
            }

            setLoading(false);
            setSuccess(true);
            storage.setItem('rs_last_updated', new Date().toISOString());
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error("Failed to sync profile with backend", error);
            // Fallback to local storage only if backend fails (not ideal but avoids blocking user)
            storage.setItem('rs_profile', formData);
            storage.setItem('rs_skills', skills);
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
            {/* Personal Information */}
            <div className="glass-panel p-8 rounded-3xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600">
                        <FiUser size={20} />
                    </div>
                    <h3 className="heading-md">Personal Information</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            className="input-modern"
                            placeholder="John Doe"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="input-modern bg-slate-50 dark:bg-slate-900/50 cursor-not-allowed text-slate-500"
                            placeholder="john@example.com"
                            required
                            readOnly
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Phone</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="input-modern"
                            placeholder="+1 (555) 000-0000"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">University/Education</label>
                        <input
                            type="text"
                            name="education"
                            value={formData.education}
                            onChange={handleChange}
                            className="input-modern"
                            placeholder="University of Technology"
                        />
                    </div>
                </div>
            </div>

            {/* Professional Details */}
            <div className="glass-panel p-8 rounded-3xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-900/20 flex items-center justify-center text-violet-600">
                        <FiBriefcase size={20} />
                    </div>
                    <h3 className="heading-md">Professional Details</h3>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Professional Summary</label>
                        <textarea
                            name="about"
                            value={formData.about}
                            onChange={handleChange}
                            rows={4}
                            className="input-modern resize-none"
                            placeholder="Briefly describe your professional background..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Experience</label>
                        <textarea
                            name="experience"
                            value={formData.experience}
                            onChange={handleChange}
                            rows={4}
                            className="input-modern resize-none"
                            placeholder="List your recent work experience..."
                        />
                    </div>
                </div>
            </div>

            {/* Skills */}
            <div className="glass-panel p-8 rounded-3xl">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
                        <FiLayers size={20} />
                    </div>
                    <h3 className="heading-md">Skills & Expertise</h3>
                </div>

                <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Skills</label>
                    <SkillTagInput skills={skills} setSkills={setSkills} />
                    <p className="text-xs text-slate-500 mt-2">Type a skill and press Enter to add</p>
                </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="sticky bottom-6 z-10 flex justify-end">
                <div className="glass-card px-6 py-4 rounded-2xl flex items-center gap-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/40 dark:border-slate-700 shadow-2xl">
                    <AnimatePresence>
                        {success && (
                            <motion.div
                                key="success-message"
                                initial={{ opacity: 0, x: 10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="flex items-center text-emerald-600 dark:text-emerald-400 font-medium text-sm"
                            >
                                <FiCheckCircle className="mr-2" />
                                <span>Changes saved</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary flex items-center gap-2 px-8"
                    >
                        {loading ? (
                            <FiLoader className="animate-spin" />
                        ) : (
                            <>
                                <FiSave />
                                <span>Save Changes</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
}
