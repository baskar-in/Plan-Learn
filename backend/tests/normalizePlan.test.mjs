// Tests for tidying Gemini's reply into the shape the app uses. Run with: node --test "backend/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePlan } from '../utils/normalizePlan.js';

const day = { date: 'Dec 21, 2026 (Monday)', activities: [{ time: '07:00 AM - 08:00 AM', type: 'Learn', activity: 'Intro' }] };

test('the expected shape passes through unchanged in meaning', () => {
    const out = normalizePlan({
        personalizedStudyPlan: {
            topicOverview: { topic: 'SQL', significance: 'Used everywhere.', applications: ['Reports', 'Apps'] },
            learningObjectives: ['Write SELECT queries'],
            studySchedule: { dayOverview: [day] },
            learningResources: { books: [{ title: 'SQL Book', description: 'Good' }] },
            assessment: { methods: ['Quiz'], frequency: 'Weekly' },
            adjustments: { guidance: ['Go slower'] },
        },
    }).personalizedStudyPlan;
    assert.deepEqual(out.topicOverview, { topic: 'SQL', significance: 'Used everywhere.', applications: ['Reports', 'Apps'] });
    assert.deepEqual(out.learningObjectives, ['Write SELECT queries']);
    assert.equal(out.studySchedule.dayOverview.length, 1);
    assert.equal(out.learningResources.books.length, 1);
    assert.deepEqual(out.assessment, { methods: ['Quiz'], frequency: 'Weekly' });
    assert.deepEqual(out.adjustments, { guidance: ['Go slower'] });
});

test('natureOfTopic is used when topicOverview is missing', () => {
    const out = normalizePlan({
        personalizedStudyPlan: { natureOfTopic: { overview: 'Overview text', applications: 'One sentence of uses.' } },
    }).personalizedStudyPlan;
    assert.equal(out.topicOverview.significance, 'Overview text');
    assert.deepEqual(out.topicOverview.applications, ['One sentence of uses.']);
});

test('plan name falls back to topicOfInterest, then to the topic the user typed', () => {
    const fromProfile = normalizePlan({ personalizedStudyPlan: { userProfile: { topicOfInterest: 'NoSQL' } } }, { topic: 'typed' });
    assert.equal(fromProfile.personalizedStudyPlan.topicOverview.topic, 'NoSQL');
    const fromUser = normalizePlan({ personalizedStudyPlan: {} }, { topic: 'typed topic' });
    assert.equal(fromUser.personalizedStudyPlan.topicOverview.topic, 'typed topic');
});

test('single sentences become lists and blanks are dropped', () => {
    const out = normalizePlan({
        personalizedStudyPlan: {
            learningObjectives: ['A', '  ', null, 'B'],
            assessment: { methods: 'Take a quiz' },
            adjustments: { guidance: 'Rest well' },
        },
    }).personalizedStudyPlan;
    assert.deepEqual(out.learningObjectives, ['A', 'B']);
    assert.deepEqual(out.assessment.methods, ['Take a quiz']);
    assert.deepEqual(out.adjustments.guidance, ['Rest well']);
});

test('assessment or guidance sent as a plain list still works', () => {
    const out = normalizePlan({ personalizedStudyPlan: { assessment: ['Quiz'], adjustments: ['Rest'] } }).personalizedStudyPlan;
    assert.deepEqual(out.assessment.methods, ['Quiz']);
    assert.deepEqual(out.adjustments.guidance, ['Rest']);
});

test('broken days, activities and resources are removed', () => {
    const out = normalizePlan({
        personalizedStudyPlan: {
            studySchedule: { dayOverview: [day, { date: 'x', activities: [] }, null, { activities: day.activities }] },
            learningResources: { books: [{ description: 'no title' }], videos: 'not a list', onlineCourses: [{ courseTitle: 'Course', description: '' }] },
        },
    }).personalizedStudyPlan;
    assert.equal(out.studySchedule.dayOverview.length, 1);
    assert.deepEqual(Object.keys(out.learningResources), ['onlineCourses']);
});

test('missing or junk input gives an empty but complete shape', () => {
    for (const raw of [undefined, null, {}, { personalizedStudyPlan: 'oops' }]) {
        const out = normalizePlan(raw).personalizedStudyPlan;
        assert.equal(out.topicOverview.topic, '');
        assert.deepEqual(out.studySchedule.dayOverview, []);
        assert.deepEqual(out.learningResources, {});
        assert.deepEqual(out.adjustments.guidance, []);
    }
});
