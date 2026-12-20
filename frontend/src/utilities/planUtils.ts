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
        return plan.progress && plan.progress.total > 0 ? { label: 'All activities done', tone: 'done' as const } : null;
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

// ---------- Plan summary helpers ----------

// "07:00 PM - 09:00 PM" or "01:00 AM to 02:00 AM" -> start/end times and length in minutes.
export const parseTimeWindow = (studyTime: string = '') => {
    const parts = studyTime.split(/\s+(?:-|–|to)\s+/i).map((p) => p.trim());
    if (parts.length !== 2) return null;
    const start = dayjs(parts[0], ['hh:mm A', 'h:mm A'], true);
    const end = dayjs(parts[1], ['hh:mm A', 'h:mm A'], true);
    if (!start.isValid() || !end.isValid()) return null;
    let minutes = end.diff(start, 'minute');
    if (minutes <= 0) minutes += 24 * 60; // window crosses midnight
    return { start, end, minutes };
};

// "1:00 – 2:00 AM" when both are AM/PM, otherwise "11:00 PM – 1:00 AM".
export const formatTimeWindow = (studyTime: string) => {
    const w = parseTimeWindow(studyTime);
    if (!w) return studyTime;
    return w.start.format('A') === w.end.format('A')
        ? `${w.start.format('h:mm')} – ${w.end.format('h:mm A')}`
        : `${w.start.format('h:mm A')} – ${w.end.format('h:mm A')}`;
};

// 60 -> "1 hr", 90 -> "1 hr 30 min", 45 -> "45 min"
export const formatMinutes = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h && m) return `${h} hr ${m} min`;
    if (h) return `${h} hr${h > 1 ? 's' : ''}`;
    return `${m} min`;
};

// Number of study sessions: dates in the plan that fall on a study day.
export const countSessions = (studyDuration: string, studyDays: string[] = []) => {
    const { start, end } = parseDuration(studyDuration);
    if (!start || !end || studyDays.length === 0) return null;
    let count = 0;
    for (let d = start.startOf('day'); !d.isAfter(end, 'day'); d = d.add(1, 'day')) {
        if (studyDays.some((s) => s && s.slice(0, 3).toLowerCase() === d.format('ddd').toLowerCase())) count += 1;
    }
    return count;
};

export const LEVELS = [
    { key: 'beginner', label: 'Beginner' },
    { key: 'intermediate', label: 'Intermediate' },
    { key: 'advanced', label: 'Advanced' },
];

// Accepts the stored "Begineer" spelling too.
export const levelIndex = (level: string = '') => {
    const l = level.toLowerCase();
    if (l.startsWith('beg')) return 0;
    if (l.startsWith('int')) return 1;
    if (l.startsWith('adv')) return 2;
    return -1;
};


// True when a learning-resources object has at least one group with items in it.
export const hasResources = (resources?: Record<string, unknown[]>) =>
    !!resources && Object.values(resources).some((items) => Array.isArray(items) && items.length > 0);

// A list that may arrive as one sentence; returns non-empty strings only.
export const toList = (value: unknown): string[] => {
    if (Array.isArray(value)) return value.filter((v): v is string => typeof v === 'string' && v.trim() !== '');
    return typeof value === 'string' && value.trim() ? [value.trim()] : [];
};
