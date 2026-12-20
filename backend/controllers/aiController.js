import asyncHandler from 'express-async-handler';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';

import { generateAiPrompt } from '../utils/aiPrompt.js';
import { AiError, generateStudyPlanWithAi } from '../utils/gemini.js';
import { normalizePlan } from '../utils/normalizePlan.js';

dayjs.extend(customParseFormat);

const LEVELS = ['Begineer', 'Beginner', 'Intermediate', 'Advanced'];
const GOAL_MAX = 200;
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const badRequest = (res, message) => {
    res.status(400);
    throw new Error(message);
};

// @desc    Generate a study plan with Gemini (the API key stays on the server)
// @route   POST /api/study-plan/generate
// @access  Public (rate limited)
const generateStudyPlan = asyncHandler(async (req, res) => {
    const { topic, goal, level, dateRange, timeRange, schedule } = req.body || {};

    // Validate input so the prompt can't be abused or broken.
    const cleanTopic = typeof topic === 'string' ? topic.trim() : '';
    if (cleanTopic.length < 2 || cleanTopic.length > 150) {
        badRequest(res, 'Please enter a topic between 2 and 150 characters.');
    }
    // Goal is optional. Keep it to one plain line so it can't reshape the prompt.
    if (goal !== undefined && goal !== null && typeof goal !== 'string') {
        badRequest(res, 'Please enter your goal as text.');
    }
    const cleanGoal = typeof goal === 'string' ? goal.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
    if (cleanGoal.length > GOAL_MAX) {
        badRequest(res, `Please keep your goal under ${GOAL_MAX} characters.`);
    }
    if (!LEVELS.includes(level)) {
        badRequest(res, 'Please select a valid level of expertise.');
    }
    if (!Array.isArray(dateRange) || dateRange.length !== 2 ||
        !dateRange.every((d) => typeof d === 'string' && dayjs(d, 'DD-MM-YYYY', true).isValid())) {
        badRequest(res, 'Please select valid start and end dates.');
    }
    const [start, end] = dateRange.map((d) => dayjs(d, 'DD-MM-YYYY', true));
    if (end.isBefore(start)) {
        badRequest(res, 'The end date must be after the start date.');
    }
    if (end.diff(start, 'day') > 366) {
        badRequest(res, 'Please choose a plan of one year or less.');
    }
    if (!Array.isArray(timeRange) || timeRange.length !== 2 ||
        !timeRange.every((t) => typeof t === 'string' && dayjs(t, 'hh:mm A', true).isValid())) {
        badRequest(res, 'Please select a valid daily time window.');
    }
    if (!Array.isArray(schedule) || schedule.length === 0 || !schedule.every((d) => DAYS.includes(d))) {
        badRequest(res, 'Please select at least one study day.');
    }

    const prompt = generateAiPrompt({
        topic: cleanTopic,
        goal: cleanGoal,
        level,
        dateRange,
        timeRange,
        schedule: [...new Set(schedule)],
    });

    try {
        const plan = normalizePlan(await generateStudyPlanWithAi(prompt), { topic: cleanTopic });
        if (plan.personalizedStudyPlan.studySchedule.dayOverview.length === 0) {
            console.error('Gemini: plan has no usable schedule');
            throw new AiError(502, 'The AI returned a plan without a schedule. Please try again.');
        }
        res.status(200).json({ response: plan, message: 'Study plan generated successfully' });
    } catch (error) {
        if (error instanceof AiError) {
            res.status(error.status);
            throw new Error(error.message);
        }
        throw error;
    }
});

export { generateStudyPlan };
