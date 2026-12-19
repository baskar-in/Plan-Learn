import dayjs from "dayjs";

import WeekdayStrip from "./WeekdayStrip";
import { CalendarIcon, ClockIcon } from "../../icons";
import {
    countSessions, formatMinutes, formatRange, formatTimeWindow, LEVELS,
    levelIndex, parseDuration, parseTimeWindow,
} from "../../utilities/planUtils";

type PlanStatsProps = {
    studyDuration: string;
    studyTime: string;
    studyDays: string[];
    levelOfExpertise: string;
    totalTimeCommitment: string;
}

const icon = "h-4 w-4 flex-none text-brand-600";
const DaysIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={icon}>
        <path d="M8 2v4" /><path d="M16 2v4" /><rect x="3" y="4" width="18" height="18" rx="2" /><path d="m9 16 2 2 4-4" />
    </svg>
);
const LevelIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={icon}>
        <path d="M4 20v-4" /><path d="M10 20v-8" /><path d="M16 20V8" /><path d="M22 20V4" />
    </svg>
);
const TotalIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={icon}>
        <path d="M10 2h4" /><path d="M12 14l3-3" /><circle cx="12" cy="14" r="8" />
    </svg>
);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Plain-language status for the plan's dates.
const datesHelper = (studyDuration: string) => {
    const { start, end } = parseDuration(studyDuration);
    if (!start || !end) return '';
    const total = end.diff(start, 'day') + 1;
    const today = dayjs().startOf('day');
    let status = '';
    if (today.isBefore(start)) {
        const d = start.diff(today, 'day');
        status = d === 1 ? 'starts tomorrow' : `starts in ${d} days`;
    } else if (today.isAfter(end)) {
        status = 'ended';
    } else {
        const d = end.diff(today, 'day');
        status = d === 0 ? 'ends today' : `ends in ${plural(d, 'day')}`;
    }
    return `${plural(total, 'day')} · ${status}`;
};

type ItemProps = {
    label: string;
    icon: JSX.Element;
    children: React.ReactNode;
    helper?: string;
    stacked?: boolean;
    className?: string;
}

// One summary item. On phones it's a row (label left, value right); from 640px it's a tile.
const Item = ({ label, icon, children, helper, stacked = false, className = '' }: ItemProps) => (
    <div className={`flex gap-3 bg-white px-4 py-3.5 sm:flex-col sm:justify-start sm:gap-2 sm:p-5 ${stacked ? 'flex-col' : 'items-start justify-between'} ${className}`}>
        <dt className="flex flex-none items-center gap-2 whitespace-nowrap text-sm text-slate-600 sm:text-xs sm:font-semibold sm:uppercase sm:tracking-wide sm:text-slate-500">
            {icon}
            {label}
        </dt>
        <dd className={`min-w-0 ${stacked ? '' : 'text-right sm:text-left'}`}>
            <div className="text-[15px] font-semibold leading-snug text-slate-900 [text-wrap:balance] sm:text-lg">{children}</div>
            {helper && <p className="mt-0.5 text-xs text-slate-500 sm:mt-1">{helper}</p>}
        </dd>
    </div>
);

// Summary of a study plan: when, how long, which days, level and total time.
// Session length and total time are worked out from the dates and time window,
// so they always match what the user picked.
const PlanStats = ({
    studyDuration,
    studyTime,
    studyDays = [],
    levelOfExpertise,
    totalTimeCommitment,
}: PlanStatsProps) => {
    const window = parseTimeWindow(studyTime);
    const sessions = countSessions(studyDuration, studyDays);
    const daysPerWeek = new Set((studyDays || []).map((d) => (d || '').slice(0, 3).toLowerCase())).size;
    const level = levelIndex(levelOfExpertise);
    const levelLabel = level >= 0 ? LEVELS[level].label : levelOfExpertise;
    // On phones the level value sits on the right, so the meter wraps under it right-aligned.
    const stackedLevel = "justify-end sm:justify-start";
    const total = window && sessions ? formatMinutes(window.minutes * sessions) : totalTimeCommitment;

    return (
        <dl
            className="short-details grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-flow-row-dense lg:grid-cols-3 xl:grid-flow-row xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1.15fr)_auto_minmax(0,1fr)_minmax(0,1fr)]"
            aria-label="Plan summary"
        >
            <Item label="Dates" icon={<CalendarIcon className={icon} />} helper={datesHelper(studyDuration)}>
                {formatRange(studyDuration) || '—'}
            </Item>
            <Item label="Daily time" icon={<ClockIcon className={icon} />} helper={window ? `${formatMinutes(window.minutes)} per session` : ''}>
                {formatTimeWindow(studyTime) || '—'}
            </Item>
            <Item
                label="Study days"
                icon={<DaysIcon />}
                helper={daysPerWeek === 7 ? 'Every day' : daysPerWeek ? `${plural(daysPerWeek, 'day')} a week` : ''}
                stacked
                className="sm:col-span-2 xl:col-span-1"
            >
                <WeekdayStrip studyDays={studyDays} />
            </Item>
            <Item label="Level" icon={<LevelIcon />}>
                <span className={`flex flex-wrap items-center gap-x-2.5 gap-y-1.5 ${stackedLevel}`}>
                    {levelLabel || '—'}
                    {
                        level >= 0 &&
                        <span className="inline-flex gap-1" role="img" aria-label={`${level + 1} of 3`}>
                            {LEVELS.map((l, i) => (
                                <span key={l.key} className={`h-2 w-4 rounded-full ${i <= level ? 'bg-brand-600' : 'bg-slate-200'}`} />
                            ))}
                        </span>
                    }
                </span>
            </Item>
            <Item
                label="Total time"
                icon={<TotalIcon />}
                helper={window && sessions ? `${plural(sessions, 'session')} × ${formatMinutes(window.minutes)}` : ''}
            >
                {total || '—'}
            </Item>
        </dl>
    )
}

export default PlanStats
