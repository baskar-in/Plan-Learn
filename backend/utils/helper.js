import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(customParseFormat);

// Is this a real IANA time zone name (e.g. "Asia/Kolkata")?
export const isValidTimeZone = (zone) => {
    if (!zone || typeof zone !== 'string' || zone.length > 64) return false;
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: zone });
        return true;
    } catch {
        return false;
    }
};

// The user's time zone, sent by the frontend in the X-Timezone header.
// Falls back to DEFAULT_TIMEZONE, then UTC (the old behaviour).
export const getRequestTimeZone = (req) => {
    const header = req?.headers?.['x-timezone'];
    if (isValidTimeZone(header)) return header;
    if (isValidTimeZone(process.env.DEFAULT_TIMEZONE)) return process.env.DEFAULT_TIMEZONE;
    return 'UTC';
};

// A session is missed when its end time has passed in the user's own time zone.
// activity.date is the calendar day (stored as UTC midnight); activity.time is the
// local time window, e.g. "7:00 PM - 7:45 PM" or "07:00 PM to 07:45 PM".
export const isActivityOverdue = (activity, timeZone = 'UTC') => {
    if (!activity || activity.isComplete) return false;
    const zone = isValidTimeZone(timeZone) ? timeZone : 'UTC';
    const match = String(activity.time || '').match(/(\d{1,2}:\d{2}\s*[AP]M)\s*(?:to|-|–|—)\s*(\d{1,2}:\d{2}\s*[AP]M)/i);
    if (!match || !activity.date) return false;
    const day = dayjs.utc(activity.date).format('YYYY-MM-DD');
    const end = dayjs.tz(`${day} ${match[2].toUpperCase()}`, 'YYYY-MM-DD h:mm A', zone);
    if (!end.isValid()) return false;
    return end.isBefore(dayjs());
};

export const extractFormattedDate = (date) => {
    return dayjs(date, [
        "DD-MM-YYYY",
        "MMMM D, YYYY",
        "MMM D, YYYY",
        "YYYY-MM-DD",
        "MM/DD/YYYY",
        "D MMM YYYY",
    ]).format("YYYY-MM-DD")
};

export const formatDateString = (dateString) => {
    const match = dateString.match(/(\d{1,2}-\d{1,2}-\d{4}|\w{3,} \d{1,2}, \d{4}|\d{4}-\d{2}-\d{2})/g);
    if (!match) return [];

    return match.map(date =>
        dayjs(date, [
            "DD-MM-YYYY",
            "MMMM D, YYYY",
            "MMM D, YYYY",
            "YYYY-MM-DD",
            "MM/DD/YYYY",
            "D MMM YYYY",
        ]).format("MMM D, YYYY")
    );
};

export const formatTimeString = (timeString) => {
    // Accepts "07:00 PM to 09:00 PM", "07:00 PM - 09:00 PM" and "07:00 PM – 09:00 PM".
    const match = (timeString || '').match(/(\d{1,2}:\d{2}\s*[AP]M)\s*(?:to|-|–|—)\s*(\d{1,2}:\d{2}\s*[AP]M)/i);
    if (!match) return [];
    return match.slice(1);
};