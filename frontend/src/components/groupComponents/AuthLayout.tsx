import { useNavigate } from "react-router-dom";

import Logo from "../baseComponents/Logo";

type AuthLayoutProps = {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}

const highlights = [
    'AI-generated, day-by-day study schedules',
    'Hand-picked books, courses and videos',
    'Progress tracking for every session',
];

// Split-screen layout shared by the sign in and sign up pages.
const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => {
    const navigate = useNavigate();
    return (
        <div className="auth-page-wrapper grid min-h-[100vh] bg-white lg:grid-cols-2">
            <div className="relative hidden overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-brand-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
                <div aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/25 blur-3xl" />
                <div aria-hidden="true" className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-violet-500/20 blur-3xl" />
                <Logo inverted onClick={() => navigate('/')} className="relative w-fit" />
                <div className="relative max-w-md">
                    <h2 className="text-3xl font-bold leading-tight tracking-tight">Your personal AI study planner.</h2>
                    <p className="mt-4 text-slate-300">Build a plan around your goals and your schedule, then follow it one session at a time.</p>
                    <ul className="mt-8 space-y-3">
                        {
                            highlights.map((item) => (
                                <li key={item} className="flex items-center gap-3 text-sm text-slate-200">
                                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-500/20 text-brand-300 ring-1 ring-brand-400/30" aria-hidden="true">
                                        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                                            <path fillRule="evenodd" d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.5 7.57a1 1 0 0 1-1.42 0L3.29 9.74a1 1 0 1 1 1.42-1.408l3.79 3.82 6.79-6.856a1 1 0 0 1 1.414-.006Z" clipRule="evenodd" />
                                        </svg>
                                    </span>
                                    {item}
                                </li>
                            ))
                        }
                    </ul>
                </div>
                <p className="relative text-xs text-slate-400">Study plans generated with Gemini AI</p>
            </div>
            <div className="flex items-center justify-center px-4 py-12 sm:px-8">
                <div className="w-full max-w-[400px] animate-fade-up">
                    <Logo onClick={() => navigate('/')} className="mb-10 lg:hidden" />
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
                    <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
                    <div className="mt-8">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AuthLayout
