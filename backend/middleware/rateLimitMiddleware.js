import RateLimit from '../models/rateLimitModel.js';

// Limits how often one user (or, for guests, one IP address) can call an endpoint.
// Defaults: 5 requests per 10 minutes. Override with GENERATE_LIMIT and GENERATE_WINDOW_MINUTES.
const clientIp = (req) =>
    (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket?.remoteAddress || 'unknown';

export const rateLimit = (name, {
    limit = Number(process.env.GENERATE_LIMIT) || 5,
    windowMinutes = Number(process.env.GENERATE_WINDOW_MINUTES) || 10,
} = {}) => async (req, res, next) => {
    const who = req.user?._id ? `user:${req.user._id}` : `ip:${clientIp(req)}`;
    const key = `${name}:${who}`;
    const now = new Date();
    try {
        // Count this request in the current window, or start a new window.
        let entry = await RateLimit.findOneAndUpdate(
            { key, expiresAt: { $gt: now } },
            { $inc: { count: 1 } },
            { new: true },
        );
        if (!entry) {
            entry = await RateLimit.findOneAndUpdate(
                { key },
                { $set: { count: 1, expiresAt: new Date(now.getTime() + windowMinutes * 60 * 1000) } },
                { new: true, upsert: true },
            );
        }
        if (entry.count > limit) {
            const retryAfter = Math.max(1, Math.ceil((entry.expiresAt.getTime() - now.getTime()) / 1000));
            res.set('Retry-After', String(retryAfter));
            res.status(429);
            const minutes = Math.ceil(retryAfter / 60);
            return next(new Error(`You've generated ${limit} plans recently. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`));
        }
        return next();
    } catch (error) {
        // Never block users because the limiter itself failed.
        console.error(`Rate limit check failed: ${error.message}`);
        return next();
    }
};
