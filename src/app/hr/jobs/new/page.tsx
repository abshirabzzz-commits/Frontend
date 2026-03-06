"use client";
import React from 'react';
import JobForm from '../JobForm';

export default function NewJobPage() {
    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Create New Job Posting</h1>
            <JobForm />
        </div>
    );
}
