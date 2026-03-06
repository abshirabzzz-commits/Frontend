"use client";
import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { getFileUrl } from '@/utils/api';
import { FiSearch, FiBell, FiChevronDown, FiUser, FiLogOut, FiMenu, FiHome, FiBriefcase, FiUpload, FiSettings } from 'react-icons/fi';
import { useSidebar } from '@/context/SidebarContext';

export default function Navbar() {
    const { user, siteBranding, logout } = useAuth();
    const { toggleSidebar } = useSidebar();
    const pathname = usePathname();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const isHR = user?.role === 'hr';

    const getNavLinks = () => {
        if (!user) return [{ name: 'Home', href: '/' }, { name: 'Jobs', href: '/jobs' }];
        if (isHR) return [
            { name: 'Dashboard', href: '/hr/dashboard' },
            { name: 'Jobs', href: '/hr/jobs' }
        ];
        return [
            { name: 'Dashboard', href: '/dashboard' },
            { name: 'Jobs', href: '/jobs' },
            { name: 'Upload Resume', href: '/dashboard/upload' }
        ];
    };

    const navLinks = getNavLinks();

    return (
        <header className="fixed top-0 left-0 right-0 h-16 z-[60] glass-panel border-b-0 rounded-none px-4 lg:px-8 flex items-center justify-between transition-all duration-300">
            <div className="flex items-center gap-8">
                <div className="flex items-center gap-4">
                    {isHR && (
                        <button
                            onClick={toggleSidebar}
                            className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all focus:outline-none"
                            aria-label="Toggle Sidebar"
                        >
                            <FiMenu size={24} />
                        </button>
                    )}

                    {/* Brand Logo */}
                    <Link href={isHR ? "/hr/dashboard" : "/dashboard"} className="flex items-center gap-2 group">
                        <div className="relative w-8 h-8">
                            <img
                                src={getFileUrl(user?.companyLogo) || siteBranding.logo || "/HireNest.png"}
                                alt={user?.companyName || siteBranding.name}
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <span className="text-2xl font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                            {user?.companyName || siteBranding.name}
                        </span>
                    </Link>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-1 bg-slate-100/50 dark:bg-slate-800/50 p-1 rounded-xl backdrop-blur-sm border border-slate-200/50 dark:border-slate-700/50">
                    {navLinks.map((link) => {
                        const isActive = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`relative px-4 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                    ? 'text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-800 shadow-sm'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/50 dark:hover:bg-slate-800/50'
                                    }`}
                            >
                                {link.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="flex items-center gap-4">
                <div className="hidden md:flex items-center bg-slate-100/50 dark:bg-slate-800/50 px-3 py-2 rounded-xl border border-transparent focus-within:border-indigo-500/50 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all duration-200 w-64 max-w-xs">
                    <FiSearch className="text-slate-400 mr-2" />
                    <input
                        type="text"
                        placeholder="Search candidates..."
                        className="bg-transparent border-none focus:ring-0 text-sm w-full text-slate-700 dark:text-slate-200 placeholder-slate-400 p-0 shadow-none"
                    />
                </div>

                <div className="flex items-center gap-3">
                    {user?.role === 'job_seeker' ? (
                        <Link
                            href="/dashboard/applications"
                            className="relative p-2.5 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all duration-200"
                            title="Job Status History"
                        >
                            <FiBell size={20} />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
                        </Link>
                    ) : (
                        <button className="relative p-2.5 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-all duration-200">
                            <FiBell size={20} />
                            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-slate-900"></span>
                        </button>
                    )}

                    <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 mx-1"></div>

                    {/* User Dropdown */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className="flex items-center gap-3 pl-2 cursor-pointer group hover:bg-slate-100/50 dark:hover:bg-slate-800/50 rounded-xl p-1 transition-all"
                        >
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white leading-none mb-1 group-hover:text-indigo-600 transition-colors">
                                    {user?.fullName || user?.name || 'Guest'}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role?.replace('_', ' ') || 'User'}</p>
                            </div>
                            <div className="relative">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md ring-2 ring-white dark:ring-slate-900 group-hover:ring-indigo-100 dark:group-hover:ring-indigo-900/30 transition-all duration-300">
                                    {(user?.fullName || user?.name || 'U')[0].toUpperCase()}
                                </div>
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-900"></div>
                            </div>
                            <FiChevronDown className={`text-slate-400 group-hover:text-slate-600 transition-transform duration-200 hidden sm:block ${isDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {isDropdownOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                    transition={{ duration: 0.2 }}
                                    className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden py-1 z-50"
                                >
                                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Signed in as</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                                    </div>

                                    <div className="py-1">
                                        <Link
                                            href={isHR ? "/hr/profile" : "/dashboard/profile"}
                                            onClick={() => setIsDropdownOpen(false)}
                                            className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            <FiUser className="w-4 h-4" />
                                            Profile
                                        </Link>
                                    </div>

                                    <div className="py-1 border-t border-slate-100 dark:border-slate-800">
                                        <button
                                            onClick={() => {
                                                logout();
                                                setIsDropdownOpen(false);
                                            }}
                                            className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                                        >
                                            <FiLogOut className="w-4 h-4" />
                                            Sign out
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
}
