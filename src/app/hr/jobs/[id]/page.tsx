"use client";
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import JobForm from '../JobForm';
import { apiClient } from '@/utils/api';

export default function EditJobPage() {
    const params = useParams();
    const id = params.id;
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchJob(id as string);
        }
    }, [id]);

    const fetchJob = async (id: string) => {
        try {
            const response: any = await apiClient.get(`/jobs/${id}/`);
            setJob(response);
        } catch (error) {
            console.error("Failed to fetch job", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading job details...</div>;
    if (!job) return <div>Job not found</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Edit Job Posting</h1>
            <JobForm initialData={job} isEditing={true} />
        </div>
    );
}
