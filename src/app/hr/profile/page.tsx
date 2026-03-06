"use client";
import React from 'react';
import HRProfileForm from '@/components/HRProfileForm';

export default function HRProfilePage() {
    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white font-display text-3xl">Account Information</h1>
                <p className="text-slate-500 dark:text-slate-400">View and update your professional personal details.</p>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <HRProfileForm />
            </div>
        </div>
    );
}
