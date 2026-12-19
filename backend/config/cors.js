// CORS configuration shared by every route, including preflight (OPTIONS) requests.
//
// ORIGIN_BASE_URL: comma-separated list of frontend URLs allowed to call this API,
//   e.g. "https://plan-learn-frontend.vercel.app,https://www.example.com".
//   Trailing slashes and letter case are ignored, so "https://site.app/" also works.
// ORIGIN_PREVIEW_PATTERN (optional): a regular expression for extra allowed origins,
//   e.g. "^https://plan-learn-frontend-[a-z0-9-]+\\.vercel\\.app$" for Vercel preview deployments.
// Outside production, the Vite dev server (localhost:5173) is also allowed.

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '').toLowerCase();

const configuredOrigins = (process.env.ORIGIN_BASE_URL || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

const devOrigins = process.env.NODE_ENV === 'production'
    ? []
    : ['http://localhost:5173', 'http://127.0.0.1:5173'];

const allowedOrigins = new Set([...configuredOrigins, ...devOrigins]);

let previewPattern = null;
if (process.env.ORIGIN_PREVIEW_PATTERN) {
    try {
        previewPattern = new RegExp(process.env.ORIGIN_PREVIEW_PATTERN);
    } catch (error) {
        console.error(`CORS: invalid ORIGIN_PREVIEW_PATTERN (${error.message}); ignoring it.`);
    }
}

if (configuredOrigins.length === 0) {
    console.warn('CORS: ORIGIN_BASE_URL is not set, so browser requests from the deployed frontend will be blocked.');
}

export const isAllowedOrigin = (origin) => {
    const normalized = normalizeOrigin(origin);
    return allowedOrigins.has(normalized) || Boolean(previewPattern && previewPattern.test(normalized));
};

export const corsOptions = {
    origin: (origin, callback) => {
        // Requests without an Origin header (curl, server-to-server, health checks) are not CORS requests.
        if (!origin || isAllowedOrigin(origin)) {
            return callback(null, true);
        }
        // Log to the server (Vercel logs) so a mismatch is easy to spot, but don't throw:
        // the browser will block the response on its own.
        console.warn(`CORS: blocked request from origin "${origin}". Allowed: ${[...allowedOrigins].join(', ') || '(none)'}`);
        return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Timezone'],
    optionsSuccessStatus: 204,
};
