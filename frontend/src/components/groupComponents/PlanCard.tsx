import dayjs from "dayjs";

import Badge from "../baseComponents/Badge";
import PlanProgress from "./PlanProgress";
import WeekdayStrip from "./WeekdayStrip";
import { CalendarIcon, ClockIcon, DeleteIcon } from "../../icons";
import { formatRange, PlanListItem, STATUS_META, statusKey, timelineText } from "../../utilities/planUtils";

type PlanCardProps = {
    plan: PlanListItem;
    onOpen: () => void;
    onDelete: () => void;
}

const PlanCard = ({ plan, onOpen, onDelete }: PlanCardProps) => {
    const { topic, studyDuration, studyTime, studyDays, studyPlanStatus, totalTimeCommitment, createdAt } = plan;
    const meta = STATUS_META[statusKey(studyPlanStatus)];
    const timeline = timelineText(studyDuration);
    return (
        <article
            className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 pt-6 shadow-soft transition duration-200 before:absolute before:inset-x-0 before:top-0 before:h-1 ${meta.accent} hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift focus-within:ring-4 focus-within:ring-brand-100`}
        >
            {/* Status + where today falls in the plan */}
            <div className="flex h-8 items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                    <Badge>{studyPlanStatus}</Badge>
                    {timeline && <span className="truncate text-xs text-slate-500">{timeline}</span>}
                </div>
                <button
                    type="button"
                    className="icon-btn icon-btn-danger relative z-10 -mr-2.5 h-11 w-11 flex-none md:-mr-2 md:h-9 md:w-9"
                    aria-label={`Delete ${topic}`}
                    onClick={onDelete}
                >
                    <DeleteIcon className="h-5 w-5" />
                </button>
            </div>

            {/* Title: two-line slot, text anchored to the bottom. The button covers the whole card. */}
            <div className="mt-2 flex min-h-[2.75em] items-end text-lg leading-snug">
                <h2 className="w-full font-semibold text-slate-900" title={topic}>
                    <button
                        type="button"
                        onClick={onOpen}
                        className="block w-full text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-brand-700"
                    >
                        <span className="line-clamp-2 [overflow-wrap:anywhere]">{topic}</span>
                    </button>
                </h2>
            </div>

            {/* Progress + next session (falls back to time elapsed when the API has no progress data) */}
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <PlanProgress plan={plan} />
            </div>

            {/* Schedule */}
            <dl className="mt-4 space-y-2 text-sm">
                <div className="flex items-center gap-2.5">
                    <dt className="flex-none text-slate-400"><span className="sr-only">Dates</span><CalendarIcon className="h-4 w-4" /></dt>
                    <dd className="min-w-0 truncate text-slate-700">{formatRange(studyDuration) || '—'}</dd>
                </div>
                <div className="flex items-center gap-2.5">
                    <dt className="flex-none text-slate-400"><span className="sr-only">Time</span><ClockIcon className="h-4 w-4" /></dt>
                    <dd className="min-w-0 truncate text-slate-700">{studyTime || '—'}</dd>
                    {
                        totalTimeCommitment &&
                        <span className="ml-auto flex-none rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">{totalTimeCommitment}</span>
                    }
                </div>
            </dl>
            <div className="mt-3">
                <WeekdayStrip studyDays={studyDays} />
            </div>

            {/* Footer pinned to the bottom */}
            <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    <p className="text-xs text-slate-500">Created {dayjs(createdAt).format('MMM D, YYYY')}</p>
                    <span aria-hidden="true" className="text-sm font-semibold text-brand-700 transition group-hover:translate-x-0.5">Open →</span>
                </div>
            </div>
        </article>
    )
}

export default PlanCard
