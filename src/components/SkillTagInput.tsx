"use client";
import React, { useState, KeyboardEvent } from 'react';
import { FiX, FiPlus } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

interface SkillTagInputProps {
    skills: string[];
    setSkills: (skills: string[]) => void;
}

export default function SkillTagInput({ skills, setSkills }: SkillTagInputProps) {
    const [input, setInput] = useState('');

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSkill();
        }
    };

    const addSkill = () => {
        const trimmedInput = input.trim();
        if (trimmedInput && !skills.includes(trimmedInput)) {
            setSkills([...skills, trimmedInput]);
            setInput('');
        }
    };

    const removeSkill = (skillToRemove: string) => {
        setSkills(skills.filter(skill => skill !== skillToRemove));
    };

    return (
        <div className="w-full">
            <div className="flex gap-2 mb-3">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="input-field"
                    placeholder="Add a skill (e.g. React, Python)"
                />
                <button
                    type="button"
                    onClick={addSkill}
                    className="btn-primary"
                >
                    <FiPlus />
                </button>
            </div>

            <div className="flex flex-wrap gap-2">
                <AnimatePresence>
                    {skills.map((skill) => (
                        <motion.span
                            key={skill}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-medium flex items-center gap-2"
                        >
                            {skill}
                            <button
                                type="button"
                                onClick={() => removeSkill(skill)}
                                className="hover:text-red-500 transition-colors"
                                aria-label={`Remove ${skill}`}
                            >
                                <FiX size={14} />
                            </button>
                        </motion.span>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
