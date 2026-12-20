// Gemini doesn't always follow the example's JSON exactly: it may rename a section
// (natureOfTopic instead of topicOverview), leave out the topic name, or send a single
// sentence where a list is expected. This turns its reply into the shape the app uses,
// so every part the pages read is present and has the right type.

const text = (value) => (typeof value === 'string' ? value.trim() : '');

// A list of non-empty strings. A single sentence becomes a one-item list.
const list = (value) => {
    if (Array.isArray(value)) return value.map(text).filter(Boolean);
    const single = text(value);
    return single ? [single] : [];
};

const activities = (value) => (Array.isArray(value) ? value : [])
    .filter((a) => a && typeof a === 'object')
    .map((a) => ({ ...a, time: text(a.time), type: text(a.type), activity: text(a.activity) }))
    .filter((a) => a.time && a.activity);

const days = (value) => (Array.isArray(value) ? value : [])
    .filter((d) => d && typeof d === 'object')
    .map((d) => ({ ...d, date: text(d.date), activities: activities(d.activities) }))
    .filter((d) => d.date && d.activities.length > 0);

// Keeps only resource groups that are lists, and only entries with something to show.
const resources = (value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
    return Object.fromEntries(
        Object.entries(value)
            .filter(([, items]) => Array.isArray(items))
            .map(([key, items]) => [key, items.filter((r) => r && typeof r === 'object' && (text(r.title) || text(r.courseTitle)))])
            .filter(([, items]) => items.length > 0),
    );
};

export const normalizePlan = (raw, { topic = '' } = {}) => {
    const plan = raw?.personalizedStudyPlan || {};
    const profile = plan.userProfile && typeof plan.userProfile === 'object' ? plan.userProfile : {};
    const overview = [plan.topicOverview, plan.natureOfTopic, plan.topicNature]
        .find((o) => o && typeof o === 'object') || {};
    const assessment = plan.assessment && typeof plan.assessment === 'object' && !Array.isArray(plan.assessment)
        ? plan.assessment : { methods: plan.assessment };
    const adjustments = plan.adjustments && typeof plan.adjustments === 'object' && !Array.isArray(plan.adjustments)
        ? plan.adjustments : { guidance: plan.adjustments };

    return {
        personalizedStudyPlan: {
            ...plan,
            userProfile: {
                ...profile,
                levelOfExpertise: text(profile.levelOfExpertise),
                studyDuration: text(profile.studyDuration),
                studyDays: list(profile.studyDays),
                studyTime: text(profile.studyTime),
                totalTimeCommitment: text(profile.totalTimeCommitment),
            },
            topicOverview: {
                topic: text(overview.topic) || text(profile.topicOfInterest) || text(topic),
                significance: text(overview.significance) || text(overview.overview) || text(overview.description),
                applications: list(overview.applications),
            },
            learningObjectives: list(plan.learningObjectives),
            studySchedule: { dayOverview: days(plan.studySchedule?.dayOverview) },
            learningResources: resources(plan.learningResources),
            assessment: { methods: list(assessment.methods), frequency: text(assessment.frequency) },
            adjustments: { guidance: list(adjustments.guidance) },
        },
    };
};
