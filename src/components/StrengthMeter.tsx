"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import storage, { Profile } from '@/utils/storage';

export default function StrengthMeter() {
    const [strength, setStrength] = useState(0);

    const calculateStrength = () => {
        let score = 0;
        const profile = storage.getItem<Profile>('rs_profile');

        if (profile) {
            if (profile.fullName) score += 10;
            if (profile.email) score += 10;
            if (profile.phone) score += 10;
            if (profile.education) score += 10;
            if (profile.experience) score += 20;
            if (profile.about) score += 10;
        }

        const skills = storage.getItem<string[]>('rs_skills');
        if (skills && skills.length > 0) score += 20;

        if (score > 100) score = 100;
        setStrength(score);
    };

    useEffect(() => {
        calculateStrength();
        // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
    }, []);

    const getColor = (s: number) => {
        if (s < 40) return 'bg-red-500';
        if (s < 70) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-end mb-4">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Profile Strength</h3>
                    <p className="text-sm text-slate-500">Complete your profile to stand out</p>
                </div>
                <span className={`text-2xl font-bold ${strength < 40 ? 'text-red-500' : strength < 70 ? 'text-yellow-500' : 'text-green-500'}`}>
                    {strength}%
                </span>
            </div>

            <div className="w-full h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                    className={`h-full rounded-full ${getColor(strength)}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${strength}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                />
            </div>

            <div className="mt-4 text-xs text-slate-400">
                {strength < 100 ? (
                    <p>Tip: Add more skills and upload your resume to reach 100%.</p>
                ) : (
                    <p className="text-green-500 font-medium">Excellent! Your profile is fully optimized.</p>
                )}
            </div>
        </div>
    );
}
