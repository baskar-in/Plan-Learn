import dayjs, { Dayjs } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";

import { AddPlannerDataType } from "../types";

dayjs.extend(customParseFormat);

// Formats the Create plan form uses (and the backend expects).
export const DATE_FORMAT = 'DD-MM-YYYY';
export const TIME_FORMAT = 'hh:mm A';

// Limits shared with the backend validation (backend/controllers/aiController.js).
export const TOPIC_MAX = 150;
export const TOPIC_MIN = 2;
export const GOAL_MAX = 200;
export const MAX_PLAN_DAYS = 366;      // end may be at most 366 days after start
export const MIN_SESSION_MINUTES = 15;
export const LONG_SESSION_MINUTES = 4 * 60;

export const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const WEEKDAYS = ALL_DAYS.slice(0, 5);
export const WEEKENDS = ALL_DAYS.slice(5);

export type PlanFormField = 'topic' | 'goal' | 'level' | 'dateRange' | 'timeRange' | 'schedule';
export type PlanFormErrors = Partial<Record<PlanFormField, string>>;

// The order fields appear in, used to focus the first one with a problem.
export const FIELD_ORDER: PlanFormField[] = ['topic', 'goal', 'level', 'dateRange', 'timeRange', 'schedule'];

const parseDates = (dateRange: string[] = []) => {
    if (dateRange.length !== 2 || !dateRange[0] || !dateRange[1]) return null;
    const start = dayjs(dateRange[0], DATE_FORMAT, true);
    const end = dayjs(dateRange[1], DATE_FORMAT, true);
    return start.isValid() && end.isValid() ? { start, end } : null;
};

// Length of the daily window in minutes (null until both times are picked).
export const windowMinutes = (timeRange: string[] = []) => {
    if (timeRange.length !== 2 || !timeRange[0] || !timeRange[1]) return null;
    const start = dayjs(timeRange[0], TIME_FORMAT, true);
    const end = dayjs(timeRange[1], TIME_FORMAT, true);
    if (!start.isValid() || !end.isValid()) return null;
    return end.diff(start, 'minute');
};

// Which weekdays (full names) occur between the chosen dates. All seven once the range is a week or longer.
export const daysInRange = (dateRange: string[] = []) => {
    const dates = parseDates(dateRange);
    if (!dates) return new Set(ALL_DAYS);
    const found = new Set<string>();
    for (let d = dates.start; !d.isAfter(dates.end, 'day') && found.size < 7; d = d.add(1, 'day')) {
        found.add(d.format('dddd'));
    }
    return found;
};

// Number of study sessions: dates in the range that fall on a chosen study day.
export const sessionCount = (dateRange: string[] = [], schedule: string[] = []) => {
    const dates = parseDates(dateRange);
    if (!dates || schedule.length === 0) return null;
    const chosen = new Set(schedule);
    let count = 0;
    for (let d = dates.start; !d.isAfter(dates.end, 'day'); d = d.add(1, 'day')) {
        if (chosen.has(d.format('dddd'))) count += 1;
    }
    return count;
};

export const planLengthDays = (dateRange: string[] = []) => {
    const dates = parseDates(dateRange);
    return dates ? dates.end.diff(dates.start, 'day') + 1 : null;
};

// One message per field that needs attention. Empty object = ready to generate.
export const validatePlanForm = (form: AddPlannerDataType): PlanFormErrors => {
    const errors: PlanFormErrors = {};

    const topic = (form.topic || '').trim();
    if (!topic) errors.topic = 'Enter what you want to learn.';
    else if (topic.length < TOPIC_MIN) errors.topic = `Use at least ${TOPIC_MIN} characters.`;
    else if (topic.length > TOPIC_MAX) errors.topic = `Keep it under ${TOPIC_MAX} characters.`;

    if ((form.goal || '').trim().length > GOAL_MAX) errors.goal = `Keep your goal under ${GOAL_MAX} characters.`;

    if (!form.level) errors.level = 'Choose your current level.';

    const dates = parseDates(form.dateRange);
    if (!dates) errors.dateRange = 'Pick a start and an end date.';
    else if (dates.end.diff(dates.start, 'day') > MAX_PLAN_DAYS) errors.dateRange = 'Plans can be up to 1 year long.';

    const minutes = windowMinutes(form.timeRange);
    if (minutes === null) errors.timeRange = 'Pick when your daily study time starts and ends.';
    else if (minutes < MIN_SESSION_MINUTES) errors.timeRange = `Make it at least ${MIN_SESSION_MINUTES} minutes long.`;

    if (!form.schedule || form.schedule.length === 0) {
        errors.schedule = 'Pick at least one study day.';
    } else if (dates && sessionCount(form.dateRange, form.schedule) === 0) {
        errors.schedule = 'None of these days fall between your dates. Pick another day or widen the dates.';
    }
    return errors;
};

// Gentle warnings that don't block generating.
export const timeWarning = (timeRange: string[]) => {
    const minutes = windowMinutes(timeRange);
    return minutes !== null && minutes > LONG_SESSION_MINUTES
        ? 'That\'s a long daily session. Shorter, regular sessions are usually easier to keep up.'
        : '';
};

// ---------- Presets ----------

export const datePresets = (today: Dayjs = dayjs()) => {
    const start = today.startOf('day');
    return [
        { label: '1 week', range: [start, start.add(6, 'day')] },
        { label: '2 weeks', range: [start, start.add(13, 'day')] },
        { label: '1 month', range: [start, start.add(1, 'month').subtract(1, 'day')] },
    ].map((p) => ({ label: p.label, value: p.range.map((d) => d.format(DATE_FORMAT)) }));
};

export const TIME_PRESETS = [
    { label: 'Morning', hint: '7–8 AM', value: ['07:00 AM', '08:00 AM'] },
    { label: 'Lunch', hint: '1–2 PM', value: ['01:00 PM', '02:00 PM'] },
    { label: 'Evening', hint: '7–9 PM', value: ['07:00 PM', '09:00 PM'] },
];

export const DAY_PRESETS = [
    { label: 'Weekdays', value: WEEKDAYS },
    { label: 'Weekends', value: WEEKENDS },
    { label: 'Every day', value: ALL_DAYS },
];

export const LEVEL_CHOICES = [
    // value keeps the stored spelling "Begineer" so existing data and the prompt are unchanged.
    { value: 'Begineer', label: 'Beginner', hint: 'New to this topic' },
    { value: 'Intermediate', label: 'Intermediate', hint: 'Know the basics' },
    { value: 'Advanced', label: 'Advanced', hint: 'Want depth and practice' },
];


// ---- Remember the last daily time and study days (this browser only) ----

const LAST_SCHEDULE_KEY = 'planLearn:lastSchedule';

export type LastSchedule = { timeRange: string[]; schedule: string[] };

// Returns the saved time and days, or null if nothing valid is saved.
export const loadLastSchedule = (): LastSchedule | null => {
    try {
        const raw = localStorage.getItem(LAST_SCHEDULE_KEY);
        if (!raw) return null;
        const saved = JSON.parse(raw);
        const timeRange = Array.isArray(saved?.timeRange) ? saved.timeRange : [];
        const schedule = Array.isArray(saved?.schedule) ? saved.schedule.filter((d: unknown) => ALL_DAYS.includes(d as string)) : [];
        const timeOk = timeRange.length === 2 && timeRange.every((t: unknown) => typeof t === 'string' && dayjs(t, TIME_FORMAT, true).isValid())
            && (windowMinutes(timeRange) ?? 0) >= MIN_SESSION_MINUTES;
        if (!timeOk || schedule.length === 0) return null;
        return { timeRange, schedule };
    } catch {
        return null;
    }
};

export const saveLastSchedule = (value: LastSchedule) => {
    try {
        localStorage.setItem(LAST_SCHEDULE_KEY, JSON.stringify(value));
    } catch {
        // Storage can be full or blocked; remembering is only a convenience.
    }
};

export const clearLastSchedule = () => {
    try {
        localStorage.removeItem(LAST_SCHEDULE_KEY);
    } catch {
        // Ignore: see saveLastSchedule.
    }
};
