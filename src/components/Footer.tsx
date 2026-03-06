import Link from 'next/link';
import { FaGithub, FaTwitter, FaLinkedin, FaInstagram } from 'react-icons/fa';
import { useAuth } from '@/context/AuthContext';

export default function Footer() {
    const { user, siteBranding } = useAuth();
    const currentYear = new Date().getFullYear();

    return (
        <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
                    {/* Brand Column */}
                    <div className="max-w-md space-y-4">
                        <Link href="/" className="inline-block">
                            <span className="text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400">
                                {user?.companyName || siteBranding.name}
                            </span>
                        </Link>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            AI-powered resume optimization to help you land your dream job. Smart analysis, instant feedback, and professional formatting.
                        </p>
                        <div className="flex space-x-4 pt-2">
                            <SocialLink href="https://twitter.com" icon={<FaTwitter />} label="Twitter" />
                            <SocialLink href="https://github.com" icon={<FaGithub />} label="GitHub" />
                            <SocialLink href="https://linkedin.com" icon={<FaLinkedin />} label="LinkedIn" />
                            <SocialLink href="https://instagram.com" icon={<FaInstagram />} label="Instagram" />
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="flex gap-16">
                        <div>
                            <h3 className="text-slate-200 font-semibold mb-6">Navigation</h3>
                            <ul className="space-y-4">
                                <FooterLink href="/">Home</FooterLink>
                                <FooterLink href="/jobs">Browse Jobs</FooterLink>
                                <FooterLink href="/dashboard">Job Seeker Dashboard</FooterLink>
                                <FooterLink href="/hr/dashboard">Recruiter Dashboard</FooterLink>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-slate-800 flex justify-between items-center">
                    <p className="text-slate-500 text-sm italic">
                        © {currentYear} {user?.companyName || siteBranding.name}. AI-Powered Career Excellence.
                    </p>
                    <p className="text-slate-600 text-[10px] uppercase tracking-widest font-bold">
                        Professional Edition
                    </p>
                </div>
            </div>
        </footer>
    );
}

function SocialLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:bg-indigo-500/10 hover:text-indigo-400 transition-all duration-300 border border-slate-700 hover:border-indigo-500/30"
            aria-label={label}
        >
            {icon}
        </a>
    );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <li>
            <Link
                href={href}
                className="text-slate-400 hover:text-indigo-400 transition-colors text-sm block"
            >
                {children}
            </Link>
        </li>
    );
}
