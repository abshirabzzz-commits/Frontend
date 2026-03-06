"use client";
import React, { useEffect, useState, use } from 'react';
import { apiClient } from '@/utils/api';
import ApplicantsTable from '@/components/ApplicantsTable';
import { FiArrowLeft } from 'react-icons/fi';
import Link from 'next/link';

export default function JobApplicantsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [applicants, setApplicants] = useState<any[]>([]);
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [jobData, appsData] = await Promise.all([
                apiClient.get<any>(`/jobs/${id}/`),
                apiClient.get<any[]>(`/applications/?job=${id}`)
            ]);
            setJob(jobData);
            setApplicants(appsData);
        } catch (error) {
            console.error("Failed to fetch job applicants", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    href="/hr/jobs"
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                >
                    <FiArrowLeft className="w-6 h-6 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        Applicants for {job?.title}
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400">
                        {applicants.length} total candidates sorted by match score
                    </p>
                </div>
            </div>

            <ApplicantsTable
                applicants={applicants}
                onStatusUpdate={fetchData}
            />
        </div>
    );
}
