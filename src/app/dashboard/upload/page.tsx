"use client";
import React from 'react';
import ResumeUploadCard from '@/components/ResumeUploadCard';
import { motion } from 'framer-motion';
import { FiUploadCloud, FiCheck } from 'react-icons/fi';

export default function UploadPage() {
    return (
        <div className="max-w-3xl mx-auto">
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-10 text-center"
            >
                <div className="inline-flex items-center justify-center p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl mb-6 shadow-sm ring-1 ring-indigo-100 dark:ring-indigo-800/30">
                    <FiUploadCloud className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-display bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-800 to-slate-700 dark:from-white dark:via-indigo-200 dark:to-slate-300 mb-4 tracking-tight">
                    Upload Your Resume
                </h1>
                <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
                    Upload your PDF resume to get started with the analysis. We&apos;ll help you optimize it for your dream job.
                </p>
            </motion.div>

            <ResumeUploadCard />

            <div className="mt-12 grid md:grid-cols-3 gap-6">
                {[
                    { title: 'Instant Feedback', desc: 'Get immediate analysis on your resume strength.' },
                    { title: 'Skill Matching', desc: 'Identify missing keywords and skills for your target role.' },
                    { title: 'Format Check', desc: 'Ensure your resume is ATS-friendly and perfectly formatted.' }
                ].map((item, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + (i * 0.1), duration: 0.5 }}
                        className="p-6 bg-white dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all"
                    >
                        <div className="w-8 h-8 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center mb-4">
                            <FiCheck className="w-4 h-4 text-green-600 dark:text-green-400" />
                        </div>
                        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
