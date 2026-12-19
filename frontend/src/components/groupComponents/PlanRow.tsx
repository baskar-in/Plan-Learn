import Badge from "../baseComponents/Badge";
import PlanProgress from "./PlanProgress";
import WeekdayStrip from "./WeekdayStrip";
import { DeleteIcon } from "../../icons";
import { formatRange, PlanListItem, STATUS_META, statusKey, timelineText } from "../../utilities/planUtils";

type PlanRowProps = {
    plan: PlanListItem;
    onOpen: () => void;
    onDelete: () => void;
}

// Compact list-view row: good for scanning many plans.
const PlanRow = ({ plan, onOpen, onDelete }: PlanRowProps) => {
    const { topic, studyDuration, studyTime, studyDays, studyPlanStatus } = plan;
    const meta = STATUS_META[statusKey(studyPlanStatus)];
    const timeline = timelineText(studyDuration);
    return (
        <li
            className={`group relative grid grid-cols-1 gap-3 bg-white p-4 pl-5 transition before:absolute before:inset-y-0 before:left-0 before:w-1 ${meta.accent} hover:bg-slate-50 focus-within:bg-slate-50 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center md:gap-x-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_auto_auto]`}
        >
            <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2">
                    <Badge>{studyPlanStatus}</Badge>
                    {timeline && <span className="truncate text-xs text-slate-500">{timeline}</span>}
                </div>
                <h2 className="text-base font-semibold text-slate-900" title={topic}>
                    <button
                        type="button"
                        onClick={onOpen}
                        className="block w-full min-w-0 text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none group-hover:text-brand-700"
                    >
                        <span className="block truncate">{topic}</span>
                    </button>
                </h2>
                <p className="mt-0.5 truncate text-sm text-slate-500">{formatRange(studyDuration)} · {studyTime}</p>
            </div>
            <PlanProgress plan={plan} compact />
            {/* On mobile the days and actions share one line; on desktop they are separate columns */}
            <div className="flex items-center justify-between gap-3 md:col-span-2 lg:col-span-1 lg:contents">
            <WeekdayStrip studyDays={studyDays} size="sm" />
            <div className="flex items-center justify-end gap-1">
                <button
                    type="button"
                    className="icon-btn icon-btn-danger relative z-10 h-11 w-11 md:h-9 md:w-9"
                    aria-label={`Delete ${topic}`}
                    onClick={onDelete}
                >
                    <DeleteIcon className="h-5 w-5" />
                </button>
                <span aria-hidden="true" className="hidden text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-700 lg:block">
                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5"><path fillRule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.168 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z" clipRule="evenodd" /></svg>
                </span>
            </div>
            </div>
        </li>
    )
}

export default PlanRow
