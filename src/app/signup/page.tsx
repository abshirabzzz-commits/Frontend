"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { getFileUrl } from "@/utils/api";
import { motion, AnimatePresence } from 'framer-motion';
import { FiUser, FiMail, FiLock, FiArrowRight, FiCheck } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { FaGithub } from 'react-icons/fa';
import { useForm } from 'react-hook-form';

export default function SignupPage() {
    const { signup, siteBranding } = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors, ...formState },
        setValue,
        watch
    } = useForm({
        defaultValues: {
            name: '',
            email: '',
            password: '',
            role: 'job_seeker'
        }
    });

    const role = watch('role');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [currentSlide, setCurrentSlide] = useState(0);

    const slides = [
        {
            image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2564&auto=format&fit=crop",
            title: "Streamline your hiring process with AI",
            description: "Join thousands of recruiters who use our AI-powered platform to screen resumes faster and find the best talent."
        },
        {
            image: "https://images.unsplash.com/photo-1551434678-e076c223a692?q=80&w=2670&auto=format&fit=crop",
            title: "Intelligent Candidate Ranking",
            description: "Our advanced algorithms automatically rank candidates based on their skills and experience match with your job requirements."
        },
        {
            image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2670&auto=format&fit=crop",
            title: "Collaborative Hiring Decisions",
            description: "Share candidate profiles, leave comments, and make better hiring decisions together with your team."
        }
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const onSubmit = async (data: any) => {
        setIsLoading(true);
        setError('');

        try {
            await signup(data.name, data.email.toLowerCase(), data.password, data.role);
        } catch (err: any) {
            let msg = 'Failed to create account. Please try again.';

            if (err.data) {
                const errorData = err.data;
                if (errorData.username) msg = errorData.username[0];
                else if (errorData.email) msg = errorData.email[0];
                else if (errorData.password) msg = errorData.password[0];
                else if (errorData.detail) msg = errorData.detail;
            } else if (err.status === 400) {
                msg = 'Registration failed. Please check your details.';
            }

            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-slate-50 dark:bg-slate-950">
            {/* Left Side - Brand/Illustration Section */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-900">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url('${slides[currentSlide].image}')` }}
                    />
                </AnimatePresence>

                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 to-slate-900/90 mix-blend-multiply" />

                <div className="relative z-10 w-full h-full flex flex-col justify-between p-16 text-white">
                    <div>
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-xl p-2 flex items-center justify-center">
                                <img src={siteBranding.logo || "/HireNest.png"} alt={`${siteBranding.name} Logo`} className="w-full h-full object-contain" />
                            </div>
                            <span className="text-3xl font-bold font-display tracking-tight">{siteBranding.name}</span>
                        </div>
                    </div>

                    <div className="max-w-lg">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentSlide}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.5 }}
                            >
                                <h1 className="text-5xl font-bold font-display leading-tight mb-6">
                                    {slides[currentSlide].title}
                                </h1>
                                <p className="text-lg text-indigo-100/90 leading-relaxed mb-8">
                                    {slides[currentSlide].description}
                                </p>
                            </motion.div>
                        </AnimatePresence>

                        <div className="space-y-4">
                            {[
                                'AI-powered resume analysis',
                                'Automated candidate ranking',
                                'Bias-free screening algorithm'
                            ].map((item, index) => (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + (index * 0.1), duration: 0.5 }}
                                    className="flex items-center gap-3 text-indigo-50"
                                >
                                    <div className="w-6 h-6 rounded-full bg-indigo-500/30 flex items-center justify-center">
                                        <FiCheck className="w-3.5 h-3.5" />
                                    </div>
                                    <span className="font-medium">{item}</span>
                                </motion.div>
                            ))}
                        </div>

                        {/* Carousel Indicators */}
                        <div className="flex gap-2 mt-8">
                            {slides.map((_, index) => (
                                <button
                                    key={index}
                                    onClick={() => setCurrentSlide(index)}
                                    className={`w-2 h-2 rounded-full transition-all duration-300 ${currentSlide === index ? 'bg-white w-6' : 'bg-white/40 hover:bg-white/60'
                                        }`}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="text-sm text-indigo-200/60">
                        © 2026 ResumeScreener Inc.
                    </div>
                </div>
            </div>

            {/* Right Side - Signup Form */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-16">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md space-y-8"
                >
                    <div className="text-center lg:text-left">
                        <h2 className="text-3xl font-bold font-display text-slate-900 dark:text-white mb-2">Create an account</h2>
                        <p className="text-slate-500 dark:text-slate-400">
                            Start your journey to better hiring
                        </p>
                    </div>

                    {/* Social Login Buttons */}
                    <div className="grid grid-cols-2 gap-4">
                        <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-200">
                            <FcGoogle className="w-5 h-5" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Google</span>
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-200">
                            <FaGithub className="w-5 h-5 text-slate-900 dark:text-white" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">GitHub</span>
                        </button>
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-slate-50 dark:bg-slate-950 text-slate-500">or continue with email</span>
                        </div>
                    </div>

                    <div className="flex bg-slate-100 dark:bg-slate-900/50 p-1 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setValue('role', 'job_seeker')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${role === 'job_seeker'
                                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-300'
                                }`}
                        >
                            Job Seeker
                        </button>
                        <button
                            type="button"
                            onClick={() => setValue('role', 'hr')}
                            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${role === 'hr'
                                ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-300'
                                }`}
                        >
                            HR / Recruiter
                        </button>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm flex items-center gap-2"
                        >
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                    <FiUser className="w-5 h-5" />
                                </div>
                                <input
                                    type="text"
                                    {...register("name", { required: "Name is required" })}
                                    className="block w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400"
                                    placeholder="John Doe"
                                />
                            </div>
                            {errors.name && <p className="text-xs text-red-500 font-medium pl-1">{errors.name.message as string}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email address</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                    <FiMail className="w-5 h-5" />
                                </div>
                                <input
                                    type="email"
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: { value: /^\S+@\S+$/i, message: "Invalid email address" }
                                    })}
                                    className="block w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400"
                                    placeholder="name@company.com"
                                />
                            </div>
                            {errors.email && <p className="text-xs text-red-500 font-medium pl-1">{errors.email.message as string}</p>}
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                                    <FiLock className="w-5 h-5" />
                                </div>
                                <input
                                    type="password"
                                    {...register("password", {
                                        required: "Password is required",
                                        minLength: { value: 6, message: "Password must be at least 6 characters" }
                                    })}
                                    className="block w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200 text-slate-900 dark:text-white placeholder:text-slate-400"
                                    placeholder="••••••••"
                                />
                            </div>
                            {errors.password && <p className="text-xs text-red-500 font-medium pl-1">{errors.password.message as string}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center items-center py-3 px-4 rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/40 font-medium"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <span className="flex items-center gap-2">
                                    Create Account <FiArrowRight className="w-4 h-4" />
                                </span>
                            )}
                        </button>
                    </form>

                    <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                        Already have an account?{' '}
                        <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 hover:underline">
                            Sign in
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
