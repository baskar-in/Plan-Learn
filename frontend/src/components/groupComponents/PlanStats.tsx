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
    className?: string;
}

// Desktop tile (1024px and up).
const Item = ({ label, icon, children, helper, className = '' }: ItemProps) => (
    <div className={`flex flex-col gap-2 bg-white p-5 ${className}`}>
        <dt className="flex items-center gap-2 whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-slate-500">
            {icon}
            {label}
        </dt>
        <dd className="min-w-0">
            <div className="text-lg font-semibold leading-snug text-slate-900 [text-wrap:balance]">{children}</div>
            {helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}
        </dd>
    </div>
);

// Small uppercase heading used in the phone/tablet layout.
const SectionLabel = ({ children, icon }: { children: React.ReactNode, icon?: JSX.Element }) => (
    <dt className="flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-slate-500">
        {icon}
        {children}
    </dt>
);

const LevelMeter = ({ level }: { level: number }) => (
    level < 0 ? null :
        <span className="inline-flex gap-1" role="img" aria-label={`${level + 1} of 3`}>
            {LEVELS.map((l, i) => (
                <span key={l.key} className={`h-2 w-4 rounded-full ${i <= level ? 'bg-brand-600' : 'bg-slate-200'}`} />
            ))}
        </span>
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
    const total = window && sessions ? formatMinutes(window.minutes * sessions) : totalTimeCommitment;

    const dates = formatRange(studyDuration) || '—';
    const datesNote = datesHelper(studyDuration);
    const time = formatTimeWindow(studyTime) || '—';
    const timeNote = window ? `${formatMinutes(window.minutes)} per session` : '';
    const daysNote = daysPerWeek === 7 ? 'Every day' : daysPerWeek ? `${plural(daysPerWeek, 'day')} a week` : '';
    const totalNote = window && sessions ? `${plural(sessions, 'session')} × ${formatMinutes(window.minutes)}` : '';

    return (
        <>
            {/* Phones and tablets: grouped as When → Study days → Level & Total */}
            <dl className="short-details overflow-hidden rounded-2xl border border-slate-200 bg-white lg:hidden" aria-label="Plan summary">
                <div className="grid bg-gradient-to-br from-brand-50/70 to-white sm:grid-cols-2 sm:divide-x sm:divide-slate-200">
                    <div className="p-4 sm:p-5">
                        <SectionLabel icon={<CalendarIcon className={icon} />}>Dates</SectionLabel>
                        <dd className="mt-1.5">
                            <p className="text-lg font-bold leading-snug text-slate-900 [text-wrap:balance] sm:text-xl">{dates}</p>
                            {datesNote && <p className="mt-0.5 text-sm text-slate-600">{datesNote}</p>}
                        </dd>
                    </div>
                    <div className="px-4 pb-4 sm:p-5">
                        <SectionLabel icon={<ClockIcon className={icon} />}>Daily time</SectionLabel>
                        <dd className="mt-1.5 flex flex-wrap items-baseline gap-x-2 sm:block">
                            <p className="text-base font-semibold text-slate-900 sm:text-xl sm:font-bold">{time}</p>
                            {timeNote && <p className="text-sm text-slate-600 sm:mt-0.5"><span className="sm:hidden">· </span>{timeNote}</p>}
                        </dd>
                    </div>
                </div>
                <div className="border-t border-slate-200 p-4 sm:p-5">
                    <div className="mb-2.5 flex items-center justify-between gap-3">
                        <SectionLabel icon={<DaysIcon />}>Study days</SectionLabel>
                        {daysNote && <span className="text-sm font-medium text-slate-600">{daysNote}</span>}
                    </div>
                    <dd><WeekdayStrip studyDays={studyDays} stretch /></dd>
                </div>
                <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200">
                    <div className="min-w-0 px-3.5 py-4 min-[360px]:px-4 sm:p-5">
                        <SectionLabel icon={<LevelIcon />}>Level</SectionLabel>
                        <dd className="mt-1.5">
                            <p className="text-[15px] font-semibold text-slate-900 min-[360px]:text-base sm:text-lg">{levelLabel || '—'}</p>
                            <div className="mt-1.5"><LevelMeter level={level} /></div>
                        </dd>
                    </div>
                    <div className="min-w-0 px-3.5 py-4 min-[360px]:px-4 sm:p-5">
                        <SectionLabel icon={<TotalIcon />}>Total time</SectionLabel>
                        <dd className="mt-1.5">
                            <p className="text-[15px] font-semibold text-slate-900 min-[360px]:text-base sm:text-lg">{total || '—'}</p>
                            {totalNote && <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">{totalNote}</p>}
                        </dd>
                    </div>
                </div>
            </dl>

            {/* Laptops and desktops: tiles (3 columns, then one row from 1280px) */}
            <dl
                className="short-details hidden gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 lg:grid lg:grid-flow-row-dense lg:grid-cols-3 xl:grid-flow-row xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1.15fr)_auto_minmax(0,1fr)_minmax(0,1fr)]"
                aria-label="Plan summary"
            >
                <Item label="Dates" icon={<CalendarIcon className={icon} />} helper={datesNote}>{dates}</Item>
                <Item label="Daily time" icon={<ClockIcon className={icon} />} helper={timeNote}>{time}</Item>
                <Item label="Study days" icon={<DaysIcon />} helper={daysNote} className="lg:col-span-2 xl:col-span-1">
                    <WeekdayStrip studyDays={studyDays} />
                </Item>
                <Item label="Level" icon={<LevelIcon />}>
                    <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        {levelLabel || '—'}
                        <LevelMeter level={level} />
                    </span>
                </Item>
                <Item label="Total time" icon={<TotalIcon />} helper={totalNote}>{total || '—'}</Item>
            </dl>
        </>
    )
}

export default PlanStats
