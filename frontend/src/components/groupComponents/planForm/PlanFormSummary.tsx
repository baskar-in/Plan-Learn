import dayjs from "dayjs";

import { ALL_DAYS, DATE_FORMAT, planLengthDays, sessionCount, windowMinutes } from "../../../utilities/planForm";
import { formatMinutes, formatRange } from "../../../utilities/planUtils";

type PlanFormSummaryProps = {
    dateRange: string[];
    timeRange: string[];
    schedule: string[];
    overlap?: string;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Live preview of what the plan will contain, before spending an AI generation.
const PlanFormSummary = ({ dateRange, timeRange, schedule, overlap }: PlanFormSummaryProps) => {
    const hasDates = dateRange.length === 2 && !!dateRange[0] && !!dateRange[1];
    const minutes = windowMinutes(timeRange);
    const sessions = sessionCount(dateRange, schedule);
    const days = planLengthDays(dateRange);
    if (!hasDates && minutes === null && schedule.length === 0) return null;

    const range = hasDates
        ? formatRange(dateRange.map((d) => dayjs(d, DATE_FORMAT).format('MMM D, YYYY')).join(' - '))
        : null;
    const dayNames = schedule.length === 7 ? 'Every day' : ALL_DAYS.filter((d) => schedule.includes(d)).map((d) => d.slice(0, 3)).join(', ');
    const parts = [
        range && `${range}${days ? ` (${plural(days, 'day')})` : ''}`,
        schedule.length > 0 && dayNames,
        minutes !== null && minutes > 0 && `${formatMinutes(minutes)} a day`,
    ].filter(Boolean) as string[];
    const total = sessions && minutes && minutes > 0 ? `${plural(sessions, 'session')} × ${formatMinutes(minutes)} = ${formatMinutes(sessions * minutes)} total` : null;

    return (
        <div className="rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3" aria-live="polite">
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Your plan</p>
            <p className="mt-1 text-sm text-slate-700">{parts.join(' · ') || 'Fill in the dates, time and days to see a preview.'}</p>
            {total && <p className="mt-0.5 text-sm font-semibold text-slate-900">{total}</p>}
            {overlap && (
                <p className="mt-2 flex items-start gap-1.5 text-sm font-medium text-amber-700" role="status">
                    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 h-4 w-4 flex-none">
                        <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495ZM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5Zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                    </svg>
                    {overlap}
                </p>
            )}
        </div>
    );
};

export default PlanFormSummary;
