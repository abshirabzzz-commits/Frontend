"use client";
import React from 'react';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    ResponsiveContainer, Tooltip
} from 'recharts';

interface SkillRadarChartProps {
    requiredSkills: string;
    sharedSkills: string;
}

export default function SkillRadarChart({ requiredSkills, sharedSkills }: SkillRadarChartProps) {
    const requiredList = (requiredSkills || "").split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    const sharedList = (sharedSkills || "").split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

    // Limit to top 8 skills for visual clarity on radar
    const displaySkills = requiredList.slice(0, 8);

    const data = displaySkills.map(skill => ({
        skill: skill.charAt(0).toUpperCase() + skill.slice(1),
        Required: 100,
        Candidate: sharedList.includes(skill) ? 100 : 0,
    }));

    if (displaySkills.length < 3) {
        return (
            <div className="flex flex-col items-center justify-center p-8 text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                <p className="text-sm font-medium">Not enough skills to generate a radar chart.</p>
                <p className="text-xs mt-1">Found {sharedList.length} matches out of {requiredList.length} requirements.</p>
            </div>
        );
    }

    return (
        <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                    <PolarGrid stroke="#94a3b8" strokeDasharray="3 3" />
                    <PolarAngleAxis
                        dataKey="skill"
                        tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />

                    <Radar
                        name="Required"
                        dataKey="Required"
                        stroke="#6366f1"
                        fill="#6366f1"
                        fillOpacity={0.1}
                    />
                    <Radar
                        name="Candidate"
                        dataKey="Candidate"
                        stroke="#10b981"
                        fill="#10b981"
                        fillOpacity={0.6}
                    />
                    <Tooltip
                        contentStyle={{
                            borderRadius: '12px',
                            border: 'none',
                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                            backgroundColor: 'white',
                            fontSize: '12px'
                        }}
                    />
                </RadarChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-indigo-500/20 border border-indigo-500"></div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Required Profile</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Candidate Profile</span>
                </div>
            </div>
        </div>
    );
}
