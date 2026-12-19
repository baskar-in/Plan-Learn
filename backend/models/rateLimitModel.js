import mongoose from 'mongoose';

// Simple fixed-window rate limit counters. MongoDB removes expired documents
// automatically (TTL index on expiresAt), and the counts are shared by every
// serverless instance.
const RateLimitSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

const RateLimit = mongoose.model('RateLimit', RateLimitSchema);

export default RateLimit;
