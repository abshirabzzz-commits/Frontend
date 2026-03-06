"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { FiHome, FiBriefcase, FiSettings, FiLogOut, FiUsers, FiMenu, FiX, FiUser } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from "@/components/ProtectedRoute";

import { useSidebar } from '@/context/SidebarContext';

export default function HRLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, logout, siteBranding } = useAuth();
    const { isSidebarOpen, setSidebarOpen } = useSidebar();

    return (
        <ProtectedRoute allowedRoles={['hr']}>
            <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden">
                {/* Sidebar */}
                <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transform transition-transform duration-300 ease-in-out pt-16 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                    <div className="p-6 flex items-center justify-between">
                        <Link href="/hr/dashboard" className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xs">
                                {user?.companyName ? user.companyName[0].toUpperCase() : (siteBranding.name[0]?.toUpperCase() || "RS")}
                            </div>
                            <span className="text-xl font-bold text-slate-900 dark:text-white">
                                {user?.companyName || siteBranding.name}
                            </span>
                        </Link>
                        <button
                            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all"
                            onClick={() => setSidebarOpen(false)}
                            title="Close Sidebar"
                        >
                            <FiX className="w-6 h-6" />
                        </button>
                    </div>

                    <nav className="flex-1 px-4 space-y-2 mt-4">
                        <SidebarLink href="/hr/dashboard" icon={<FiHome />} label="Overview" onClick={() => setSidebarOpen(false)} />
                        <SidebarLink href="/hr/jobs" icon={<FiBriefcase />} label="Job Postings" onClick={() => setSidebarOpen(false)} />
                        <SidebarLink href="/hr/company" icon={<FiSettings />} label="Company Profile" onClick={() => setSidebarOpen(false)} />
                        <SidebarLink href="/hr/profile" icon={<FiUser />} label="Account Information" onClick={() => setSidebarOpen(false)} />
                    </nav>

                    <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-400">
                            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                <FiUsers />
                            </div>
                            <div className="overflow-hidden">
                                <p className="font-medium truncate">HR Manager</p>
                                <p className="text-xs">Admin Access</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                        >
                            <FiLogOut />
                            Logout
                        </button>
                    </div>
                </aside>

                <div className={`flex-1 flex flex-col h-full overflow-hidden transition-all duration-300 ${isSidebarOpen ? 'md:ml-64' : 'ml-0'}`}>
                    <main className="flex-1 overflow-y-auto p-4 md:p-12 pt-20 lg:pt-24 relative">
                        <div className="max-w-7xl mx-auto">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
}

function SidebarLink({ href, icon, label, onClick }: { href: string; icon: React.ReactNode; label: string; onClick?: () => void }) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className="flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-xl transition-colors font-medium"
        >
            {icon}
            <span>{label}</span>
        </Link>
    );
}
