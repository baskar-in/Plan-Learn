// Static, illustrative preview of a study plan for the landing page.
// Built with the same styles as the real plan screens so it always matches the app.
const rows = [
    { time: '7:00 PM', type: 'Study', text: 'Rules of hooks, useState and useEffect', done: true, tone: 'bg-brand-50 text-brand-700' },
    { time: '7:45 PM', type: 'Practice', text: 'Build a data-fetching component', done: true, tone: 'bg-violet-50 text-violet-700' },
    { time: '8:30 PM', type: 'Review', text: 'Refactor shared state with useContext', done: false, tone: 'bg-amber-50 text-amber-700' },
];

const PlanPreview = () => {
    return (
        <div className="relative mx-auto w-full max-w-3xl" aria-hidden="true">
            <div className="rounded-2xl border border-slate-200 bg-white text-left shadow-lift">
                <div className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-3">
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                    <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                </div>
                <div className="rounded-b-2xl bg-gradient-to-r from-brand-50 via-white to-white p-5 sm:p-7">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-600/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />On Going
                    </span>
                    <p className="mt-2 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">React Hooks Deep Dive</p>
                    <div className="mt-4 flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-slate-600">Progress</span>
                        <span className="font-semibold text-slate-900">8 of 12 activities · 67%</span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                        <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand-400 to-brand-600" />
                    </div>
                    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
                        <div className="mb-3 flex items-center gap-3">
                            <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-slate-900 px-1.5 text-[11px] font-bold text-white">05</span>
                            <span className="text-sm font-semibold text-slate-900">Wed, Jan 6</span>
                        </div>
                        <ul className="space-y-3">
                            {
                                rows.map((row) => (
                                    <li key={row.time} className="flex items-start gap-3">
                                        <span className={`mt-0.5 flex h-4 w-4 flex-none items-center justify-center rounded ${row.done ? 'bg-brand-600' : 'border border-slate-300'}`}>
                                            {row.done && (
                                                <svg viewBox="0 0 14 14" fill="none" className="h-3 w-3 stroke-white"><path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            )}
                                        </span>
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-xs font-semibold text-slate-900 sm:text-sm">{row.time}</span>
                                                <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${row.tone}`}>{row.type}</span>
                                            </div>
                                            <p className={`mt-0.5 text-xs sm:text-sm ${row.done ? 'text-slate-400 line-through' : 'text-slate-600'}`}>{row.text}</p>
                                        </div>
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
                </div>
            </div>
            {/* Floating accent */}
            <div className="absolute -right-6 top-16 hidden w-48 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-lift md:block">
                <p className="text-[11px] font-medium text-slate-500">Curated resources</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">3 courses · 2 books</p>
            </div>
        </div>
    )
}

export default PlanPreview
