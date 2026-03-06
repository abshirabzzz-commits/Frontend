"use client";
import React from 'react';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend,
    BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { apiClient } from '@/utils/api';
import { useAuth } from '@/context/AuthContext';

interface SkillAnalyticsProps {
    applications: any[];
    role?: 'hr' | 'job_seeker';
}

export default function SkillAnalytics({ applications, role = 'hr' }: SkillAnalyticsProps) {
    const { user } = useAuth();
    const [globalSkills, setGlobalSkills] = React.useState<any[]>([]);

    React.useEffect(() => {
        const fetchGlobalSkills = async () => {
            try {
                // Global skills distribution is only for HR typically
                if (role === 'hr') {
                    const data: any = await apiClient.get('/analytics/skills/');
                    setGlobalSkills(data);
                }
            } catch (error) {
                console.error("Failed to fetch global skills", error);
            }
        };
        fetchGlobalSkills();
    }, [role]);

    // 1. Status Distribution
    const statusData = [
        { name: 'Pending', value: applications.filter(a => a.status === 'pending').length, color: '#6366f1' },
        { name: 'Shortlisted', value: applications.filter(a => a.status === 'shortlisted').length, color: '#10b981' },
        { name: 'Rejected', value: applications.filter(a => a.status === 'rejected').length, color: '#ef4444' },
    ].filter(d => d.value > 0);

    // 2. Skill Match Rate (%) - Radar
    // We want to see which skills are being matched the most
    const allSkillsMatched = applications.flatMap(a => (a.shared_skills || "").split(',').map((s: string) => s.trim().toLowerCase())).filter(Boolean);
    const skillCounts: Record<string, number> = {};
    allSkillsMatched.forEach(s => skillCounts[s] = (skillCounts[s] || 0) + 1);

    const radarData = Object.entries(skillCounts)
        .map(([name, value]) => ({
            name: name.charAt(0).toUpperCase() + name.slice(1),
            value: (value / (applications.length || 1)) * 100
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);

    // 3. Most Matched Skills (Pool) - Bar
    const skillBarData = Object.entries(skillCounts)
        .map(([name, value]) => ({ name: name.charAt(0).toUpperCase() + name.slice(1), value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5);

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Radar Chart (Match Rate) */}
                <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Skill Match Rate (%)</h3>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        {radarData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                                    <PolarGrid stroke="#e2e8f0" />
                                    <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                                    <Radar
                                        name="Match Rate"
                                        dataKey="value"
                                        stroke="#6366f1"
                                        fill="#6366f1"
                                        fillOpacity={0.6}
                                        animationDuration={1500}
                                    />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                </RadarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="text-center text-slate-400">
                                <p className="text-sm italic">No matching skill data available yet.</p>
                                <p className="text-xs">Analytics will populate as applications are processed.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Distribution */}
                <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Application Status</h3>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        {applications.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={90}
                                        paddingAngle={5}
                                        dataKey="value"
                                        animationDuration={1500}
                                    >
                                        {statusData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="text-center text-slate-400 italic text-sm">No applications to display.</div>
                        )}
                    </div>
                </div>

                {/* Most Matched Skills Bar Chart */}
                <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
                        {role === 'hr' ? 'Most Matched Skills (Pool)' : 'Your Most In-Demand Skills'}
                    </h3>
                    <div className="h-[300px] w-full flex items-center justify-center">
                        {skillBarData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={skillBarData} layout="vertical" margin={{ left: 20, right: 20 }}>
                                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                    <XAxis type="number" hide />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        width={100}
                                        tick={{ fontSize: 11, fill: '#64748b' }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: 'transparent' }}
                                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="value" fill="#818cf8" radius={[0, 4, 4, 0]} barSize={20} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="text-center text-slate-400 italic text-sm">No skill match trends available.</div>
                        )}
                    </div>
                </div>

                {/* Global or Personal Insight */}
                <div className="glass-card p-6 rounded-2xl border border-slate-200 dark:border-slate-700 text-center flex flex-col justify-center items-center">
                    {role === 'hr' ? (
                        <>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Global Insight</h3>
                            <p className="text-slate-500 text-sm max-w-xs mx-auto mb-6">
                                View the most common skills across all candidates in the system to align your job requirements.
                            </p>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {globalSkills.slice(0, 8).map(s => (
                                    <span key={s.name} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full">
                                        {s.name}: {s.value}
                                    </span>
                                ))}
                            </div>
                        </>
                    ) : (
                        <>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Performance Insight</h3>
                            <div className="p-4 bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl border border-emerald-100 dark:border-emerald-800/30 mb-6">
                                <p className="text-emerald-700 dark:text-emerald-400 text-sm font-medium">
                                    Your average match rate is <span className="text-xl font-bold">
                                        {(applications.reduce((acc, app) => acc + app.match_score, 0) / (applications.length || 1)).toFixed(0)}%
                                    </span>
                                </p>
                            </div>
                            <p className="text-slate-500 text-xs italic">
                                Based on {applications.length} applications submitted across all job categories.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
