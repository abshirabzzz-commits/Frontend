"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient, getFileUrl } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';
import { FiSave, FiCheckCircle, FiUser, FiBriefcase, FiGlobe, FiLoader, FiMapPin, FiUpload, FiCamera } from 'react-icons/fi';

interface HRProfile {
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    designation: string;
    companyWebsite: string;
    companyLocation: string;
    about: string;
    avatar: string | File | null;
    companyLogo: string | File | null;
}

export default function HRProfileForm() {
    const { user, updateUser } = useAuth();
    const [formData, setFormData] = useState<HRProfile>({
        fullName: '',
        email: '',
        phone: '',
        companyName: '',
        designation: '',
        companyWebsite: '',
        companyLocation: '',
        about: '',
        avatar: null,
        companyLogo: null,
    });
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const logoInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response: any = await apiClient.get('/me/');
                if (response) {
                    setFormData({
                        fullName: response.full_name || '',
                        email: response.email || '',
                        phone: response.phone || '',
                        companyName: response.company_name || '',
                        designation: response.designation || '',
                        companyWebsite: response.company_website || '',
                        companyLocation: response.company_location || '',
                        about: response.skills || '',
                        avatar: response.avatar || null,
                        companyLogo: response.company_logo || null,
                    });
                    if (response.avatar) {
                        setAvatarPreview(getFileUrl(response.avatar));
                    }
                    if (response.company_logo) {
                        setLogoPreview(getFileUrl(response.company_logo));
                    }
                }
            } catch (error) {
                console.error("Failed to fetch profile:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData(prev => ({ ...prev, avatar: file }));
            const reader = new FileReader();
            reader.onloadend = () => {
                setAvatarPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData(prev => ({ ...prev, companyLogo: file }));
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
        setSuccess(false);

        try {
            const submitData = new FormData();
            submitData.append('full_name', formData.fullName);
            submitData.append('phone', formData.phone);
            submitData.append('designation', formData.designation);
            submitData.append('skills', formData.about);
            submitData.append('company_name', formData.companyName);
            submitData.append('company_website', formData.companyWebsite);
            submitData.append('company_location', formData.companyLocation);

            if (formData.avatar instanceof File) {
                submitData.append('avatar', formData.avatar);
            }
            if (formData.companyLogo instanceof File) {
                submitData.append('company_logo', formData.companyLogo);
            }

            const response: any = await apiClient.patch('/me/', submitData);

            if (response && user) {
                updateUser({
                    ...user,
                    name: response.full_name,
                    fullName: response.full_name,
                    companyName: response.company_name,
                    companyLogo: response.company_logo
                });
            }

            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
        } catch (error) {
            console.error("Failed to update profile:", error);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-slate-500">
                <FiLoader className="w-8 h-8 animate-spin mb-4 text-indigo-600" />
                <p>Loading profile details...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl mx-auto">
            {/* Account Information Header Section */}
            <div className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row items-center gap-8 bg-gradient-to-br from-white to-slate-50 dark:from-slate-800 dark:to-slate-800/50">
                <div className="relative group">
                    <div className="w-40 h-40 rounded-3xl bg-white dark:bg-slate-900 overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center group-hover:border-indigo-400 transition-all shadow-inner">
                        {avatarPreview ? (
                            <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                            <div className="flex flex-col items-center text-slate-300">
                                <FiUser className="w-12 h-12 mb-2" />
                                <span className="text-[10px] uppercase font-bold tracking-widest">No Photo</span>
                            </div>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-3 rounded-2xl shadow-xl hover:bg-indigo-700 transition-all border-4 border-white dark:border-slate-800 group-hover:scale-110 active:scale-95"
                        title="Change Profile Photo"
                    >
                        <FiCamera className="w-5 h-5" />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleAvatarChange}
                        accept="image/*"
                        className="hidden"
                    />
                </div>
                <div className="text-center md:text-left flex-1">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-3">
                        <FiCheckCircle size={12} />
                        Account Verified
                    </div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 font-display">Profile Photo</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
                        This photo will be visible to candidates and team members.
                        A professional photo helps in building better recruiter-candidate relationships.
                    </p>
                </div>
            </div>

            {/* Account Details */}
            <div className="glass-panel p-8 rounded-3xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                        <FiUser size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Account Info</h3>
                        <p className="text-sm text-slate-500">Your professional identity details.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <div className="md:col-span-1">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Full Name (Recruiter Name)</label>
                        <input
                            type="text"
                            name="fullName"
                            value={formData.fullName}
                            onChange={handleChange}
                            className="input-modern bg-slate-50/50"
                            placeholder="e.g. Robert Fox"
                            required
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Official Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="input-modern bg-slate-100 dark:bg-slate-900/50 cursor-not-allowed text-slate-500 border-slate-200"
                            placeholder="robert@company.com"
                            required
                            readOnly
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Contact Number</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className="input-modern bg-slate-50/50"
                            placeholder="+1 (555) 000-0000"
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Designation</label>
                        <div className="relative">
                            <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                name="designation"
                                value={formData.designation}
                                onChange={handleChange}
                                className="input-modern pl-11 bg-slate-50/50"
                                placeholder="e.g. HR Manager / Talent Acquisition Specialist"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Company Information */}
            <div className="glass-panel p-8 rounded-3xl">
                <div className="flex items-center gap-3 mb-8">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
                        <FiGlobe size={24} />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">Company Info</h3>
                        <p className="text-sm text-slate-500">Details about your organization.</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    <div className="md:col-span-2 flex flex-col md:flex-row items-center gap-6 mb-4">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-2xl bg-white dark:bg-slate-900 overflow-hidden border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center group-hover:border-indigo-400 transition-all shadow-inner">
                                {logoPreview ? (
                                    <img src={logoPreview} alt="Company Logo" className="w-full h-full object-contain p-2" />
                                ) : (
                                    <div className="flex flex-col items-center text-slate-300">
                                        <FiBriefcase className="w-8 h-8 mb-1" />
                                        <span className="text-[8px] uppercase font-bold tracking-widest">No Logo</span>
                                    </div>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => logoInputRef.current?.click()}
                                className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-2 rounded-xl shadow-lg hover:bg-indigo-700 transition-all border-2 border-white dark:border-slate-800"
                                title="Upload Company Logo"
                            >
                                <FiUpload className="w-4 h-4" />
                            </button>
                            <input
                                type="file"
                                ref={logoInputRef}
                                onChange={handleLogoChange}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                        <div className="flex-1 text-center md:text-left">
                            <h4 className="font-bold text-slate-900 dark:text-white">Company Logo</h4>
                            <p className="text-xs text-slate-500 mt-1">Upload your official company logo. This will be displayed on all your job postings and in the portal.</p>
                        </div>
                    </div>

                    <div className="md:col-span-1">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Company Name</label>
                        <input
                            type="text"
                            name="companyName"
                            value={formData.companyName}
                            onChange={handleChange}
                            className="input-modern bg-slate-50/50"
                            placeholder="e.g. Acme Corp"
                            required
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Company Website</label>
                        <div className="relative">
                            <FiGlobe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="url"
                                name="companyWebsite"
                                value={formData.companyWebsite}
                                onChange={handleChange}
                                className="input-modern pl-11 bg-slate-50/50"
                                placeholder="https://company.com"
                            />
                        </div>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-slate-300 uppercase tracking-tight">Office Location</label>
                        <div className="relative">
                            <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                name="companyLocation"
                                value={formData.companyLocation}
                                onChange={handleChange}
                                className="input-modern pl-11 bg-slate-50/50"
                                placeholder="City, State, Country"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Additional Info - simplified */}
            <div className="glass-panel p-8 rounded-3xl opacity-80 hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                        <FiGlobe size={18} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Additional Details</h3>
                </div>

                <div>
                    <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">About Yourself / Skills</label>
                    <textarea
                        name="about"
                        value={formData.about}
                        onChange={handleChange}
                        rows={3}
                        className="input-modern resize-none bg-slate-50/30"
                        placeholder="Expertise in talent acquisition, technical hiring..."
                    />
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
                                <span>Profile Updated</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <button
                        type="submit"
                        disabled={saving}
                        className="btn-primary flex items-center gap-2 px-8"
                    >
                        {saving ? (
                            <FiLoader className="animate-spin" />
                        ) : (
                            <>
                                <FiSave />
                                <span>Save Profile</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </form>
    );
}
