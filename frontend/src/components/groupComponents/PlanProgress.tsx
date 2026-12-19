import { nextSessionText, PlanListItem, progressPercent, STATUS_META, statusKey, timeElapsedPercent } from "../../utilities/planUtils";

type PlanProgressProps = {
    plan: PlanListItem;
    compact?: boolean;
}

const toneClass = {
    missed: 'text-red-700',
    next: 'text-slate-700',
    done: 'text-emerald-700',
};

const ToneIcon = ({ tone }: { tone: 'missed' | 'next' | 'done' }) => {
    if (tone === 'done') {
        return <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 flex-none"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" /></svg>;
    }
    if (tone === 'missed') {
        return <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 flex-none"><path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" /></svg>;
    }
    return <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 flex-none text-brand-600"><path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z" clipRule="evenodd" /></svg>;
};

// Progress bar + "Next / Missed / All done" line. Everything is spelled out in text, not just colour.
const PlanProgress = ({ plan, compact = false }: PlanProgressProps) => {
    const percent = progressPercent(plan);
    const next = nextSessionText(plan);
    const meta = STATUS_META[statusKey(plan.studyPlanStatus)];

    // Older API responses have no session progress: show how much of the plan's time has passed instead.
    if (percent === null && !next) {
        const elapsed = timeElapsedPercent(plan.studyDuration);
        if (elapsed === null) return null;
        return (
            <div className={compact ? 'min-w-0' : ''}>
                <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-slate-600">Time elapsed</span>
                    <span className="font-semibold tabular-nums text-slate-900">{elapsed}%</span>
                </div>
                <div
                    className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label={`${elapsed}% of the plan's dates have passed`}
                    aria-valuenow={elapsed}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div className={`h-full rounded-full ${meta.bar} opacity-60`} style={{ width: `${elapsed}%` }} />
                </div>
                <p className="mt-2.5 text-xs text-slate-500">Open the plan to see your progress.</p>
            </div>
        );
    }

    return (
        <div className={compact ? 'min-w-0' : ''}>
            {
                percent !== null && plan.progress &&
                <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                        <span className="text-slate-600">
                            <span className="font-semibold text-slate-900">{plan.progress.completed}</span> of {plan.progress.total} activities done
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900">{percent}%</span>
                    </div>
                    <div
                        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label={`${plan.progress.completed} of ${plan.progress.total} activities done`}
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div className={`h-full rounded-full ${meta.bar}`} style={{ width: `${Math.max(percent, percent > 0 ? 4 : 0)}%` }} />
                    </div>
                </div>
            }
            {
                next &&
                <p className={`flex items-center gap-1.5 text-sm font-medium ${toneClass[next.tone]} ${percent !== null ? 'mt-2.5' : ''}`}>
                    <ToneIcon tone={next.tone} />
                    <span className="truncate">{next.label}</span>
                </p>
            }
        </div>
    )
}

export default PlanProgress
