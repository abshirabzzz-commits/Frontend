"use client";
import React from 'react';
import ProfileForm from '@/components/ProfileForm';

export default function ProfilePage() {
    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Profile</h1>
                <p className="text-slate-500 dark:text-slate-400">Manage your personal information, experience, and skills.</p>
            </div>

            {/* Dashboard-style Profile Summary Section */}
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm mb-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Profile Summary</h2>
                </div>

                <ProfileSummary />
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">Edit Profile</h2>
                <ProfileForm />
            </div>
        </div>
    );
}

function ProfileSummary() {
    const [profile, setProfile] = React.useState<any>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const storedProfile = localStorage.getItem('rs_profile');
        if (storedProfile) {
            setProfile(JSON.parse(storedProfile));
        }
        setLoading(false);
    }, []);

    if (!profile && !loading) {
        return <p className="text-slate-500 italic">No summary added yet.</p>;
    }

    return (
        <div className="space-y-6">
            <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">About</span>
                <p className="text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{profile?.about || 'No summary added yet.'}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Contact Info</span>
                        <div className="mt-2 space-y-1">
                            <p className="text-slate-700 dark:text-slate-300 font-medium truncate">{profile?.email || 'N/A'}</p>
                            <p className="text-slate-500 dark:text-slate-400">{profile?.phone || 'N/A'}</p>
                        </div>
                    </div>
                    <div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Education</span>
                        <p className="text-slate-700 dark:text-slate-300 mt-2 font-medium bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                            {profile?.education || 'N/A'}
                        </p>
                    </div>
                </div>
                <div>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Latest Experience</span>
                    <p className="text-slate-700 dark:text-slate-300 mt-2 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        {profile?.experience || 'N/A'}
                    </p>
                </div>
            </div>
        </div>
    );
}
