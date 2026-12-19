import axiosMain from 'axios';

// The user's time zone (e.g. "Asia/Kolkata"), so the backend can tell when a
// session has really been missed in the user's own local time.
const userTimeZone = (() => {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
        return '';
    }
})();

export const axios = axiosMain.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL}`,
    withCredentials: true, // Enables sending cookies with requests
    headers: {
        'Content-Type': 'application/json',
        ...(userTimeZone ? { 'X-Timezone': userTimeZone } : {}),
    }
});
