import { CalendarIcon, ClockIcon } from "../../icons";

type PlanStatsProps = {
    studyDuration: string;
    studyTime: string;
    studyDays: string[];
    levelOfExpertise: string;
    totalTimeCommitment: string;
}

const iconClass = "h-5 w-5";

const LevelIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}>
        <path d="M4 20v-4" /><path d="M10 20v-8" /><path d="M16 20V8" /><path d="M22 20V4" />
    </svg>
);
const DaysIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}>
        <path d="M8 2v4" /><path d="M16 2v4" /><rect x="3" y="4" width="18" height="18" rx="2" /><path d="m9 16 2 2 4-4" />
    </svg>
);
const TimerIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={iconClass}>
        <path d="M10 2h4" /><path d="M12 14l3-3" /><circle cx="12" cy="14" r="8" />
    </svg>
);

// Summary tiles shown at the top of a study plan.
const PlanStats = ({
    studyDuration,
    studyTime,
    studyDays,
    levelOfExpertise,
    totalTimeCommitment,
}: PlanStatsProps) => {
    const stats = [
        { label: 'Plan duration', value: studyDuration, icon: <CalendarIcon className={iconClass} /> },
        { label: 'Preferred time', value: studyTime, icon: <ClockIcon className={iconClass} /> },
        { label: 'Preferred days', value: studyDays?.length === 7 ? 'All days' : (studyDays || []).join(', '), icon: <DaysIcon /> },
        { label: 'Level', value: levelOfExpertise === 'Begineer' ? 'Beginner' : levelOfExpertise, icon: <LevelIcon /> },
        { label: 'Session length', value: totalTimeCommitment, icon: <TimerIcon /> },
    ];
    return (
        <dl className="short-details grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {
                stats.map((stat) => (
                    <div key={stat.label} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm ring-1 ring-slate-200">
                            {stat.icon}
                        </div>
                        <div className="min-w-0">
                            <dt className="text-xs font-medium text-slate-500">{stat.label}</dt>
                            <dd className="mt-0.5 text-sm font-semibold leading-snug text-slate-900">{stat.value || '—'}</dd>
                        </div>
                    </div>
                ))
            }
        </dl>
    )
}

export default PlanStats
