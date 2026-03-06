"use client";
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiUploadCloud, FiFile, FiX, FiFileText, FiLoader } from 'react-icons/fi';
import storage from '@/utils/storage';
import { apiClient } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';

export default function ResumeUploadCard() {
    const { user, updateUser } = useAuth();
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [uploadComplete, setUploadComplete] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            validateAndSetFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            validateAndSetFile(e.target.files[0]);
        }
    };

    const validateAndSetFile = (uploadedFile: File) => {
        if (uploadedFile.type === "application/pdf") {
            setFile(uploadedFile);
            setUploadComplete(false);
            setProgress(0);
            simulateUpload(uploadedFile);
        } else {
            alert("Please upload a PDF file.");
        }
    };

    const simulateUpload = (currentFile: File) => {
        setUploading(true);
        let currentProgress = 0;
        const interval = setInterval(() => {
            currentProgress += Math.random() * 10;
            if (currentProgress >= 100) {
                currentProgress = 100;
                clearInterval(interval);
                setUploading(false);
                setUploadComplete(true);
                saveResumeConfig(currentFile);
            }
            setProgress(currentProgress);
        }, 200);
    };

    const saveResumeConfig = async (uploadedFile: File) => {
        const resumeData = {
            name: uploadedFile.name,
            size: uploadedFile.size,
            uploadDate: new Date().toISOString(),
            status: 'analyzing'
        };
        storage.setItem('rs_resume', resumeData);

        // Sync with backend
        try {
            const formData = new FormData();
            formData.append('resume', uploadedFile);
            const response: any = await apiClient.patch('/me/', formData);

            if (user) {
                updateUser({
                    ...user,
                    resume: response.resume
                });
            }
        } catch (error) {
            console.error("Failed to sync resume with backend", error);
        }
    };

    const removeFile = async () => {
        setFile(null);
        setUploadComplete(false);
        setProgress(0);
        storage.removeItem('rs_resume');
        if (inputRef.current) inputRef.current.value = '';

        // Sync with backend
        try {
            await apiClient.patch('/me/', { resume: null });
            if (user) {
                updateUser({
                    ...user,
                    resume: undefined
                });
            }
        } catch (error) {
            console.error("Failed to clear resume on backend", error);
        }
    };

    return (
        <div className="glass-panel p-8 rounded-3xl w-full max-w-2xl mx-auto">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600">
                    <FiUploadCloud size={32} />
                </div>
                <h3 className="heading-md mb-2">Upload your resume</h3>
                <p className="text-slate-500 dark:text-slate-400">
                    We accept PDF files up to 5MB.
                </p>
            </div>

            <AnimatePresence mode="wait">
                {!file ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <form
                            className={`relative w-full h-64 rounded-3xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden group
                            ${dragActive
                                    ? "border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 scale-[1.01] shadow-xl shadow-indigo-500/10"
                                    : "border-slate-300 dark:border-slate-700 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => inputRef.current?.click()}
                        >
                            <input
                                ref={inputRef}
                                type="file"
                                className="hidden"
                                accept=".pdf"
                                onChange={handleChange}
                            />

                            <div className={`absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-violet-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

                            <div className="relative z-10 flex flex-col items-center">
                                <div className={`w-16 h-16 mb-4 rounded-full bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-translate-y-1`}>
                                    <FiFileText className={`w-8 h-8 ${dragActive ? "text-indigo-600" : "text-slate-400 group-hover:text-indigo-500"}`} />
                                </div>
                                <p className="text-lg font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                    Click to upload or drag and drop
                                </p>
                                <p className="text-sm text-slate-500">PDF only (Max 5MB)</p>
                            </div>
                        </form>
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-500 shrink-0">
                                    <FiFile size={24} />
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-base font-semibold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-xs">
                                        {file.name}
                                    </p>
                                    <p className="text-sm text-slate-500">
                                        {(file.size / 1024 / 1024).toFixed(2)} MB
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={removeFile}
                                className="text-slate-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-sm">
                                <span className={`font-medium ${uploadComplete ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                                    {uploadComplete ? 'Upload Complete' : 'Uploading...'}
                                </span>
                                <span className="text-slate-500 font-medium">
                                    {Math.round(progress)}%
                                </span>
                            </div>
                            <div className="relative w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                <motion.div
                                    className={`absolute top-0 left-0 h-full rounded-full ${uploadComplete ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ ease: "linear" }}
                                />
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
