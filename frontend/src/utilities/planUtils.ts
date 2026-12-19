import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import utc from "dayjs/plugin/utc";

import { DataListType } from "../types";

dayjs.extend(customParseFormat);
dayjs.extend(utc);

export type PlanListItem = DataListType[number];

export type StatusKey = 'overdue' | 'ongoing' | 'pending' | 'complete';

// One place for how each status is named, coloured and ordered.
export const STATUS_META: Record<StatusKey, { label: string; order: number; bar: string; accent: string }> = {
    overdue: { label: 'Overdue', order: 0, bar: 'bg-red-500', accent: 'before:bg-red-500' },
    ongoing: { label: 'In progress', order: 1, bar: 'bg-brand-500', accent: 'before:bg-brand-500' },
    pending: { label: 'Not started', order: 2, bar: 'bg-amber-500', accent: 'before:bg-amber-400' },
    complete: { label: 'Completed', order: 3, bar: 'bg-emerald-500', accent: 'before:bg-emerald-500' },
};

export const statusKey = (status: string = ''): StatusKey => {
    const s = status.toLowerCase();
    if (s === 'overdue') return 'overdue';
    if (s === 'on going') return 'ongoing';
    if (s === 'complete') return 'complete';
    return 'pending';
};

const DATE_FORMATS = ["MMM D, YYYY", "MMMM D, YYYY", "DD-MM-YYYY", "YYYY-MM-DD"];

// "Dec 21, 2026 - Jan 10, 2027" -> start and end dates.
export const parseDuration = (studyDuration: string = '') => {
    const [startText, endText] = studyDuration.split(" - ");
    const start = startText ? dayjs(startText.trim(), DATE_FORMATS) : null;
    const end = endText ? dayjs(endText.trim(), DATE_FORMATS) : null;
    return {
        start: start && start.isValid() ? start : null,
        end: end && end.isValid() ? end : null,
    };
};

// Short, readable date range, e.g. "Dec 21 – Jan 10, 2027" or "Mar 8 – 11, 2026".
export const formatRange = (studyDuration: string) => {
    const { start, end } = parseDuration(studyDuration);
    if (!start || !end) return studyDuration;
    if (start.year() !== end.year()) return `${start.format('MMM D, YYYY')} – ${end.format('MMM D, YYYY')}`;
    if (start.month() === end.month()) return `${start.format('MMM D')} – ${end.format('D, YYYY')}`;
    return `${start.format('MMM D')} – ${end.format('MMM D, YYYY')}`;
};

// Where today falls in the plan, in plain words.
export const timelineText = (studyDuration: string) => {
    const { start, end } = parseDuration(studyDuration);
    if (!start || !end) return '';
    const today = dayjs().startOf('day');
    const totalDays = end.diff(start, 'day') + 1;
    if (today.isBefore(start)) {
        const days = start.diff(today, 'day');
        return days === 1 ? 'Starts tomorrow' : `Starts in ${days} days`;
    }
    if (today.isAfter(end)) {
        const days = today.diff(end, 'day');
        return days === 1 ? 'Ended yesterday' : `Ended ${days} days ago`;
    }
    return `Day ${today.diff(start, 'day') + 1} of ${totalDays}`;
};

// Next (or missed) session in plain words.
export const nextSessionText = (plan: PlanListItem) => {
    const next = plan.nextSession;
    if (!next) {
        return plan.progress && plan.progress.total > 0 ? { label: 'All sessions done', tone: 'done' as const } : null;
    }
    const date = dayjs.utc(next.date);
    const startTime = (next.time || '').split(' - ')[0];
    const today = dayjs().format('YYYY-MM-DD');
    const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');
    const dayText = date.format('YYYY-MM-DD') === today ? 'Today'
        : date.format('YYYY-MM-DD') === tomorrow ? 'Tomorrow'
            : date.format('ddd, MMM D');
    return next.isOverdue
        ? { label: `Missed: ${dayText} · ${startTime}`, tone: 'missed' as const }
        : { label: `Next: ${dayText} · ${startTime}`, tone: 'next' as const };
};

// Share of the plan's dates that have passed (0–100), used when session progress isn't available.
export const timeElapsedPercent = (studyDuration: string) => {
    const { start, end } = parseDuration(studyDuration);
    if (!start || !end) return null;
    const today = dayjs().startOf('day');
    if (today.isBefore(start)) return 0;
    if (today.isAfter(end)) return 100;
    const total = end.diff(start, 'day') + 1;
    return Math.round(((today.diff(start, 'day') + 1) / total) * 100);
};

export const progressPercent = (plan: PlanListItem) => {
    const p = plan.progress;
    if (!p || p.total === 0) return null;
    return Math.round((p.completed / p.total) * 100);
};

export const WEEKDAYS = [
    { short: 'M', full: 'Monday' },
    { short: 'T', full: 'Tuesday' },
    { short: 'W', full: 'Wednesday' },
    { short: 'T', full: 'Thursday' },
    { short: 'F', full: 'Friday' },
    { short: 'S', full: 'Saturday' },
    { short: 'S', full: 'Sunday' },
];

// Works with "Mon", "Monday" or "monday".
export const hasDay = (studyDays: string[] = [], fullName: string) =>
    studyDays.some((d) => d && d.slice(0, 3).toLowerCase() === fullName.slice(0, 3).toLowerCase());

export type SortKey = 'attention' | 'recent' | 'start' | 'name';

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
    { value: 'attention', label: 'Needs attention' },
    { value: 'recent', label: 'Recently created' },
    { value: 'start', label: 'Start date' },
    { value: 'name', label: 'Name (A–Z)' },
];

export const sortPlans = (plans: PlanListItem[], sort: SortKey) => {
    const list = [...plans];
    const startOf = (p: PlanListItem) => parseDuration(p.studyDuration).start?.valueOf() ?? 0;
    const created = (p: PlanListItem) => dayjs(p.createdAt).valueOf() || 0;
    switch (sort) {
        case 'recent':
            return list.sort((a, b) => created(b) - created(a));
        case 'start':
            return list.sort((a, b) => startOf(a) - startOf(b));
        case 'name':
            return list.sort((a, b) => (a.topic || '').localeCompare(b.topic || ''));
        default:
            return list.sort((a, b) =>
                STATUS_META[statusKey(a.studyPlanStatus)].order - STATUS_META[statusKey(b.studyPlanStatus)].order
                || startOf(a) - startOf(b));
    }
};
