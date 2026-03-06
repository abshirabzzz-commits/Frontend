"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getFileUrl } from '@/utils/api';
import {
    FiHome,
    FiSearch,
    FiBriefcase,
    FiFileText,
    FiUser,
    FiSettings,
    FiLogOut,
    FiX,
    FiMenu,
    FiClock,
    FiBell,
    FiUpload
} from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import clsx from 'clsx';

export default function Sidebar({ isOpen, setIsOpen }: { isOpen: boolean; setIsOpen: (val: boolean) => void }) {
    const pathname = usePathname();
    const { user, logout, siteBranding } = useAuth();

    const links = [
        { name: 'Dashboard', href: '/dashboard', icon: FiHome },
        { name: 'My Applications', href: '/dashboard/applications', icon: FiBriefcase },
        { name: 'Notifications', href: '/dashboard/notifications', icon: FiBell },
        { name: 'Profile', href: '/dashboard/profile', icon: FiUser },
        { name: 'Resume', href: '/dashboard/upload', icon: FiUpload },
    ];

    const sidebarVariants = {
        open: { x: 0, width: "16rem", transition: { stiffness: 1000, velocity: -100 } },
        closed: { x: "-100%", width: "0rem", transition: { stiffness: 1000 } }
    };

    return (
        <>
            <div className={`fixed inset-0 bg-black/50 z-20 lg:hidden ${isOpen ? 'block' : 'hidden'}`} onClick={() => setIsOpen(false)} />

            <motion.aside
                className={clsx(
                    "fixed lg:translate-x-0 z-30 h-screen bg-slate-900 text-white flex flex-col justify-between border-r border-slate-800 shadow-2xl",
                    isOpen ? "translate-x-0 w-72" : "-translate-x-full w-72 md:w-0 lg:w-72"
                )}
                initial={false}
                animate={isOpen ? "open" : "closed"}
                variants={{
                    open: { x: 0 },
                    closed: { x: (typeof window !== 'undefined' && window.innerWidth >= 1024) ? 0 : "-100%" }
                }}
            >
                <div className="p-6">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 relative bg-white rounded-lg flex items-center justify-center p-1">
                                <img
                                    src={getFileUrl(user?.companyLogo) || siteBranding.logo || "/HireNest.png"}
                                    alt={user?.companyName || siteBranding.name}
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = siteBranding.logo || "/HireNest.png";
                                    }}
                                />
                            </div>
                            <span className="text-xl font-bold text-slate-900 dark:text-white">
                                {user?.companyName || siteBranding.name}
                            </span>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="lg:hidden text-slate-400 hover:text-white">
                            <FiX size={24} />
                        </button>
                    </div>

                    <nav className="space-y-2">
                        {links.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;

                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={clsx(
                                        "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group",
                                        isActive
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                                    )}
                                    onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
                                >
                                    <Icon className={clsx("w-5 h-5", isActive ? "text-indigo-200" : "text-slate-500 group-hover:text-white")} />
                                    <span className="font-medium">{link.name}</span>
                                    {isActive && (
                                        <motion.div
                                            layoutId="activeTab"
                                            className="absolute left-0 w-1 h-8 bg-indigo-400 rounded-r-full"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-4 border-t border-slate-800">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    >
                        <FiLogOut className="w-5 h-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </motion.aside>
        </>
    );
}
