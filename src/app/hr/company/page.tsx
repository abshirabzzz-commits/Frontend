"use client";
import React, { useEffect, useState, useRef } from 'react';
import { apiClient, getFileUrl } from '@/utils/api';
import { FiSave, FiUpload, FiBriefcase, FiGlobe, FiInfo, FiCheckCircle, FiLoader } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

export default function CompanyProfilePage() {
    const [profile, setProfile] = useState<any>({
        name: '',
        industry: '',
        description: '',
        website: '',
        logo: null
    });
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response: any = await apiClient.get('/company/');
            if (response && response.length > 0) {
                const data = response[0];
                setProfile(data);
                if (data.logo) {
                    setLogoPreview(getFileUrl(data.logo));
                }
            }
        } catch (error) {
            console.error("Failed to fetch company profile", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setProfile({ ...profile, logo: file });
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setStatus({ type: null, message: '' });

        try {
            const formData = new FormData();
            formData.append('name', profile.name);
            formData.append('industry', profile.industry || '');
            formData.append('description', profile.description || '');
            formData.append('website', profile.website || '');

            // Only append logo if it's a File object (newly selected)
            if (profile.logo instanceof File) {
                formData.append('logo', profile.logo);
            }

            const response: any = await apiClient.get('/company/');
            if (response && response.length > 0) {
                // Update
                const id = response[0].id;
                await apiClient.put(`/company/${id}/`, formData);
            } else {
                // Create
                await apiClient.post('/company/', formData);
            }

            setStatus({ type: 'success', message: 'Company profile updated successfully!' });
            setTimeout(() => setStatus({ type: null, message: '' }), 5000);
            fetchProfile(); // Refresh to get the actual logo URL if it changed
        } catch (error) {
            console.error("Failed to save profile", error);
            setStatus({ type: 'error', message: 'Failed to save company profile. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-500">
                <FiLoader className="w-8 h-8 animate-spin mb-4 text-indigo-600" />
                <p className="animate-pulse">Loading your profile...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto pb-12">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 font-display">Company Identity</h1>
                <p className="text-slate-500 dark:text-slate-400">Define how your organization appears to potential candidates.</p>
            </header>

            <AnimatePresence>
                {status.type && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className={`p-4 rounded-xl mb-6 flex items-center gap-3 border shadow-sm ${status.type === 'success'
                            ? 'bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-900/10 dark:border-emerald-800 dark:text-emerald-400'
                            : 'bg-red-50 border-red-100 text-red-700 dark:bg-red-900/10 dark:border-red-800 dark:text-red-400'
                            }`}
                    >
                        {status.type === 'success' ? <FiCheckCircle className="shrink-0" /> : <FiInfo className="shrink-0" />}
                        <p className="text-sm font-medium">{status.message}</p>
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Brand Section */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm text-center">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-6">Company Logo</h3>

                            <div className="relative group mx-auto w-32 h-32 mb-6">
                                <div className="w-full h-full rounded-2xl bg-slate-100 dark:bg-slate-700 overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center group-hover:border-indigo-400 transition-colors">
                                    {logoPreview ? (
                                        <img src={logoPreview} alt="Company Logo" className="w-full h-full object-contain" />
                                    ) : (
                                        <FiBriefcase className="w-10 h-10 text-slate-300" />
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-2 rounded-xl shadow-lg hover:bg-indigo-700 transition-colors"
                                    title="Upload Logo"
                                >
                                    <FiUpload className="w-4 h-4" />
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleLogoChange}
                                    accept="image/*"
                                    className="hidden"
                                />
                            </div>

                            <p className="text-xs text-slate-400 leading-relaxed">
                                Recommended size: 512x512px.<br />
                                PNG or JPG preferred.
                            </p>
                        </div>
                    </div>

                    {/* Basic Info Section */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <div className="grid gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        Organization Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={profile.name}
                                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                                        className="input-modern"
                                        placeholder="e.g. Acme Corporation"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        Industry
                                    </label>
                                    <input
                                        type="text"
                                        value={profile.industry}
                                        onChange={(e) => setProfile({ ...profile, industry: e.target.value })}
                                        className="input-modern"
                                        placeholder="e.g. Technology, Healthcare, Finance"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                        Company Website
                                    </label>
                                    <div className="relative">
                                        <FiGlobe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                        <input
                                            type="url"
                                            value={profile.website}
                                            onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                                            className="input-modern pl-11"
                                            placeholder="https://www.acme.co"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
                            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                                About the Company
                            </label>
                            <p className="text-xs text-slate-400 mb-4">Briefly describe your company's mission and values.</p>
                            <textarea
                                value={profile.description}
                                onChange={(e) => setProfile({ ...profile, description: e.target.value })}
                                className="input-modern h-40 resize-none"
                                placeholder="We are a team of..."
                            />
                        </div>

                        <div className="flex justify-end gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="btn-primary py-3 px-10 flex items-center gap-2 text-base font-semibold shadow-xl shadow-indigo-500/20"
                            >
                                {saving ? (
                                    <>
                                        <FiLoader className="animate-spin" /> Saving...
                                    </>
                                ) : (
                                    <>
                                        <FiSave /> Save Profile
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
