"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiCheckCircle, FiXCircle, FiClock, FiX } from 'react-icons/fi';
import clsx from 'clsx';

export interface Notification {
    id: string;
    title: string;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    time: Date;
    read: boolean;
}

export default function NotificationCenter() {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        // Listen for custom notification events
        const handleNewNotification = (event: any) => {
            const newNotif: Notification = {
                id: Math.random().toString(36).substr(2, 9),
                title: event.detail.title,
                message: event.detail.message,
                type: event.detail.type || 'info',
                time: new Date(),
                read: false
            };
            setNotifications(prev => [newNotif, ...prev].slice(0, 10)); // Keep last 10
            setIsOpen(true); // Auto-open as requested by user ("open a window")
        };

        window.addEventListener('hn-notification', handleNewNotification);
        return () => window.removeEventListener('hn-notification', handleNewNotification);
    }, []);

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-all group"
            >
                <FiBell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white dark:border-slate-800 animate-pulse">
                        {unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 mt-4 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 z-50 overflow-hidden"
                        >
                            <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                                <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    Notifications
                                    {unreadCount > 0 && <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">New</span>}
                                </h3>
                                <div className="flex items-center gap-2">
                                    <button onClick={markAllRead} className="text-xs text-indigo-600 hover:underline font-bold">Mark all read</button>
                                    <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-slate-600"><FiX /></button>
                                </div>
                            </div>

                            <div className="max-h-96 overflow-y-auto">
                                {notifications.length > 0 ? (
                                    <div className="divide-y divide-slate-100 dark:divide-slate-700">
                                        {notifications.map((n) => (
                                            <div
                                                key={n.id}
                                                className={clsx(
                                                    "p-4 transition-colors",
                                                    !n.read ? "bg-indigo-50/30 dark:bg-indigo-900/10" : "bg-white dark:bg-transparent"
                                                )}
                                            >
                                                <div className="flex gap-3">
                                                    <div className={clsx(
                                                        "mt-1 p-1.5 rounded-lg",
                                                        n.type === 'success' ? "bg-emerald-100 text-emerald-600" :
                                                            n.type === 'error' ? "bg-red-100 text-red-600" :
                                                                "bg-indigo-100 text-indigo-600"
                                                    )}>
                                                        {n.type === 'success' ? <FiCheckCircle /> : n.type === 'error' ? <FiXCircle /> : <FiClock />}
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="text-sm font-bold text-slate-900 dark:text-white capitalize">{n.title}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{n.message}</p>
                                                        <p className="text-[10px] text-slate-400 mt-2 font-medium">{n.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-12 text-center text-slate-400">
                                        <FiBell className="w-8 h-8 mx-auto mb-3 opacity-20" />
                                        <p className="text-sm italic">No notifications yet</p>
                                        <p className="text-xs mt-1">Updates will appear here as you work.</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

// Helper to trigger notification
export const notify = (title: string, message: string, type: string = 'info') => {
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hn-notification', {
            detail: { title, message, type }
        }));
    }
};
