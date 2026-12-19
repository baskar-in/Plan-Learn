import { exampleHistory } from './aiPrompt.js';

// Server-side Gemini client. The API key stays on the server (GEMINI_API_KEY) and never
// reaches the browser.
// gemini-2.5-flash is no longer available to new API keys.
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 55000;

const generationConfig = {
    temperature: 1,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 8192,
    responseMimeType: "application/json",
};

// Error with an HTTP status and a message that is safe to show to users.
export class AiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Gemini sometimes wraps JSON in ```json fences even with responseMimeType set.
const parseJson = (text) => {
    const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    return JSON.parse(cleaned);
};

export const generateStudyPlanWithAi = async (prompt) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error('Gemini: GEMINI_API_KEY is not set.');
        throw new AiError(503, 'The AI service is not configured. Please try again later.');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    let response;
    try {
        response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
            body: JSON.stringify({
                contents: [...exampleHistory, { role: 'user', parts: [{ text: prompt }] }],
                generationConfig,
            }),
            signal: controller.signal,
        });
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new AiError(504, 'The AI took too long to respond. Please try again.');
        }
        console.error(`Gemini: request failed: ${error.message}`);
        throw new AiError(502, 'Could not reach the AI service. Please try again.');
    } finally {
        clearTimeout(timer);
    }

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        const reason = body?.error?.details?.map((d) => d.reason).filter(Boolean).join(',') || body?.error?.status || '';
        // Log the real cause for the developer (never the key); show users a friendly message.
        console.error(`Gemini: ${response.status} ${reason} ${body?.error?.message || ''}`.trim());
        if (reason.includes('API_KEY') || response.status === 401 || response.status === 403) {
            throw new AiError(503, 'The AI service is not configured correctly. Please try again later.');
        }
        if (response.status === 429) {
            throw new AiError(429, 'The AI service is busy right now. Please try again in a minute.');
        }
        if (response.status === 400) {
            throw new AiError(400, 'The AI could not process this request. Try a shorter topic or different dates.');
        }
        throw new AiError(502, 'The AI service had a problem. Please try again.');
    }

    const text = body?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) {
        const finish = body?.candidates?.[0]?.finishReason || body?.promptFeedback?.blockReason || 'empty';
        console.error(`Gemini: no text in response (${finish})`);
        throw new AiError(502, 'The AI returned an empty plan. Please try again.');
    }

    let plan;
    try {
        plan = parseJson(text);
    } catch (error) {
        console.error(`Gemini: response was not valid JSON (${error.message})`);
        throw new AiError(502, 'The AI returned a plan in an unexpected format. Please try again.');
    }
    if (!plan?.personalizedStudyPlan) {
        console.error('Gemini: JSON is missing personalizedStudyPlan');
        throw new AiError(502, 'The AI returned a plan in an unexpected format. Please try again.');
    }
    return plan;
};
