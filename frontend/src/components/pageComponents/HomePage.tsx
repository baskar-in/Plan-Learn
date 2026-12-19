import { useNavigate } from "react-router-dom";

import Button from "../baseComponents/Button";
import PlanPreview from "../groupComponents/PlanPreview";

const features = [
    {
        title: 'Personalised schedules',
        text: 'Tell us your topic, level, dates and free hours. Get a day-by-day plan that fits your week.',
        path: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
    },
    {
        title: 'Curated resources',
        text: 'Books, courses, videos and articles picked for what you are learning, all in one place.',
        path: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14ZM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
    },
    {
        title: 'Track your progress',
        text: 'Tick off sessions as you go and see each plan move from upcoming to complete.',
        path: 'M22 12h-4l-3 9L9 3l-3 9H2',
    },
];

const steps = [
    { title: 'Describe your goal', text: 'Pick a topic and your current level.' },
    { title: 'Set your time', text: 'Choose dates, a daily time window and study days.' },
    { title: 'Learn with a plan', text: 'Save the plan and check off each session.' },
];

const HomePage = () => {
    const navigate = useNavigate();
    return (
        <div className="overflow-hidden">
            {/* Hero */}
            <section className="relative">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-40 -z-0 flex justify-center">
                    <div className="h-[480px] w-[880px] rounded-full bg-gradient-to-tr from-brand-200/60 via-sky-100/60 to-violet-200/50 blur-3xl" />
                </div>
                <div className="page-container relative z-10 flex flex-col items-center pt-16 text-center sm:pt-24">
                    <span className="mb-6 inline-flex animate-fade-up items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
                        <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                        Powered by Gemini AI
                    </span>
                    <h1 className="max-w-3xl animate-fade-up text-4xl font-extrabold tracking-tight text-slate-900 [animation-delay:60ms] sm:text-5xl lg:text-6xl">
                        Plan smart. Learn fast.{' '}
                        <span className="bg-gradient-to-r from-brand-500 to-brand-800 bg-clip-text text-transparent">Achieve more.</span>
                    </h1>
                    <p className="mt-6 max-w-2xl animate-fade-up text-base text-slate-600 [animation-delay:120ms] sm:text-lg">
                        Turn any topic into a structured study plan in seconds. Plan & Learn builds a schedule around your goals and your time, then helps you stay on track.
                    </p>
                    <div className="mt-8 flex w-full animate-fade-up flex-col justify-center gap-3 [animation-delay:180ms] sm:w-auto sm:flex-row">
                        <Button
                            className='btn-primary h-12 px-6 text-base'
                            onClick={() => navigate('/create')}
                        >
                            Create my study plan
                        </Button>
                        <Button
                            className='btn-secondary h-12 px-6 text-base'
                            onClick={() => navigate('/my-plans')}
                        >
                            View my plans
                        </Button>
                    </div>
                    <div className="relative mt-14 w-full animate-fade-up px-2 [animation-delay:240ms] sm:mt-16 sm:px-8">
                        <PlanPreview />
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="page-container py-20 sm:py-24">
                <div className="mx-auto max-w-2xl text-center">
                    <p className="text-sm font-semibold text-brand-700">Why Plan & Learn</p>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Everything you need to learn on purpose</h2>
                </div>
                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {
                        features.map((feature) => (
                            <div key={feature.title} className="surface p-6 transition hover:-translate-y-1 hover:shadow-lift">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-sm" aria-hidden="true">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                                        <path d={feature.path} />
                                    </svg>
                                </div>
                                <h3 className="mt-5 text-base font-semibold text-slate-900">{feature.title}</h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.text}</p>
                            </div>
                        ))
                    }
                </div>
            </section>

            {/* How it works */}
            <section className="border-y border-slate-200 bg-white">
                <div className="page-container py-20 sm:py-24">
                    <div className="grid items-center gap-12 lg:grid-cols-2">
                        <div>
                            <p className="text-sm font-semibold text-brand-700">How it works</p>
                            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">From idea to plan in three steps</h2>
                            <ol className="mt-8 space-y-6">
                                {
                                    steps.map((step, index) => (
                                        <li key={step.title} className="flex gap-4">
                                            <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700 ring-1 ring-brand-200">{index + 1}</span>
                                            <div>
                                                <p className="font-semibold text-slate-900">{step.title}</p>
                                                <p className="mt-1 text-sm text-slate-600">{step.text}</p>
                                            </div>
                                        </li>
                                    ))
                                }
                            </ol>
                        </div>
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900 p-8 text-white shadow-lift sm:p-10">
                            <div aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" />
                            <h3 className="relative text-2xl font-bold">Ready to start?</h3>
                            <p className="relative mt-3 max-w-md text-slate-300">Your first plan takes less than a minute. No setup needed. Sign in only when you want to save it.</p>
                            <Button
                                className='btn-primary relative mt-8 h-11 px-5'
                                onClick={() => navigate('/create')}
                            >
                                Start learning smarter
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default HomePage
