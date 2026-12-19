import mongoose from 'mongoose';
import asyncHandler from 'express-async-handler';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import isBetween from 'dayjs/plugin/isBetween.js';

import StudyPlan from '../models/studyPlanModel.js';
import DayOverview from '../models/dayOverviewModel.js';
import Activity from '../models/activityModel.js';
import { extractFormattedDate, formatDateString, formatTimeString, getRequestTimeZone, isActivityOverdue } from '../utils/helper.js';

dayjs.extend(customParseFormat);
dayjs.extend(isBetween);

// Returns the plan only if it belongs to the signed-in user (null otherwise, including bad ids).
// Users get "not found" for other people's plans, so plan ids can't be probed.
const findOwnPlan = async (planId, userId, projection) => {
    if (!mongoose.isValidObjectId(planId)) return null;
    return StudyPlan.findOne({ _id: planId, userId }, projection).lean();
};

const notFound = (res) => {
    res.status(404);
    throw new Error('Study plan not found');
};

const checkOverlappingStudyPlans = async (userId, schedule, dateRange, timeRange) => {
    // Parse dateRange into start and end dates
    const [startDateStr, endDateStr] = dateRange;
    const startDate = dayjs(startDateStr, 'DD-MM-YYYY').format("YYYY-MM-DD");
    const endDate = dayjs(endDateStr, 'DD-MM-YYYY').format("YYYY-MM-DD");

    // Parse timeRange into start and end times
    const [startTimeStr, endTimeStr] = timeRange;
    const startTime = dayjs(startTimeStr, "hh:mm A").format("HH:mm");
    const endTime = dayjs(endTimeStr, "hh:mm A").format("HH:mm");

    // Ensure schedule is an array
    if (!Array.isArray(schedule)) {
        throw new Error('Schedule must be an array');
    }

    // Query the database for overlapping study plans
    const overlappingPlans = await StudyPlan.find({
        userId,
        studyDays: { $in: schedule },
        $and: [
            {
                // Duration overlapping conditions
                $or: [
                    {
                        // Case 1: New plan starts during an existing plan
                        'duration.start': { $lte: startDate },
                        'duration.end': { $gte: startDate },
                    },
                    {
                        // Case 2: New plan ends during an existing plan
                        'duration.start': { $lte: endDate },
                        'duration.end': { $gte: endDate },
                    },
                    {
                        // Case 3: New plan completely overlaps an existing plan
                        'duration.start': { $gte: startDate },
                        'duration.end': { $lte: endDate },
                    },
                ],
            },
            {
                // Time overlapping conditions (evaluated only if duration overlapping occurs)
                $or: [
                    {
                        // Check if new time overlaps with an existing time slot
                        $and: [
                            { 'time.start': { $lt: endTime } },
                            { 'time.end': { $gt: startTime } }
                        ]
                    },
                    { 'time.start': startTime }, // Exact match on start time
                    { 'time.end': endTime } // Exact match on end time
                ],
            }
        ]
    });

    return overlappingPlans;
};

// @desc        Checking study plan overlapping
// route        POST /api/study-plan/overlapping
// @access      Private
const overLappingStudyPlan = asyncHandler(async (req, res) => {
    // Always check against the signed-in user's plans, not a user id sent by the browser.
    const userId = req.user._id;
    const { dateRange, schedule, timeRange } = req.body;

    const overlappingPlans = await checkOverlappingStudyPlans(userId, schedule, dateRange, timeRange);

    if (overlappingPlans.length > 0) {
        res.status(400);
        throw new Error('Study plan is overlapping with existing study plan');
    } else {
        res.status(200).json({
            message: "No overlapping study plans found",
        });
    }
});

// @desc        Add study plan
// route        POST /api/study-plan/add
// @access      Private
const addStudyPlan = asyncHandler(async (req, res) => {
    // The plan is always saved for the signed-in user, not a user id sent by the browser.
    const userId = req.user._id;
    const { levelOfExpertise, studyDays, studyDuration, studyTime, topic, totalTimeCommitment, assessment, dayOverview, learningResources } = req.body;

    const [startDate, endDate] = formatDateString(studyDuration);
    const [startTime, endTime] = formatTimeString(studyTime);
    const duration = {
        start: extractFormattedDate(startDate),
        end: extractFormattedDate(endDate),
    }
    const time = {
        start: dayjs(startTime, "hh:mm A").format("HH:mm"),
        end: dayjs(endTime, "hh:mm A").format("HH:mm"),
    }

    const newStudyPlan = new StudyPlan({
        userId,
        levelOfExpertise,
        studyDays,
        studyDuration: `${startDate && endDate ? `${startDate} - ${endDate}` : ''}`,
        duration,
        studyTime,
        time,
        topic,
        totalTimeCommitment,
        assessment,
        learningResources,
    })
    await newStudyPlan.save();

    if (newStudyPlan) {
        // The first non-break activity of the plan starts unlocked. (Breaks aren't saved, so
        // "item 0 of day 0" is wrong when a day starts with a break: nothing would be unlocked.)
        const firstDayIndex = dayOverview.findIndex(day => (day.activities || []).some(a => a.type !== "Break"));
        const firstActivityIndex = firstDayIndex === -1 ? -1
            : dayOverview[firstDayIndex].activities.findIndex(a => a.type !== "Break");

        // Create Day Overviews and Activities
        const dayOverviewDocs = await Promise.all(dayOverview.map(async (day, dayIndex) => {
            const dayOverview = new DayOverview({
                studyPlanId: newStudyPlan._id,
                date: day.date,
                duration: day.duration
            });

            await dayOverview.save();

            // Create Activities for the Day Overview
            const activityDocs = await Promise.all(day.activities.map(async (activity, activityIndex) => {
                if (activity.type === "Break") {
                    return null;
                }

                const newActivity = new Activity({
                    studyPlanId: newStudyPlan._id,
                    dayOverviewId: dayOverview._id,
                    isDisable: !(dayIndex === firstDayIndex && activityIndex === firstActivityIndex),
                    type: activity.type,
                    time: activity.time,
                    date: extractFormattedDate(day.date),
                    activity: activity.activity
                });

                return await newActivity.save();
            }));
            const filteredActivityDocs = activityDocs.filter(activity => activity !== null);
            dayOverview.activities = filteredActivityDocs.map(a => a._id);
            await dayOverview.save();

            return dayOverview._id;
        }));

        // Update StudyPlan with Day Overview IDs
        newStudyPlan.dayOverview = dayOverviewDocs.map(a => a._id);
        await newStudyPlan.save();

        res.status(201).json({
            message: "Study plan added successfully!",
        });
    } else {
        res.status(400);
        throw new Error('Failed to create study plan');
    }
});

// @desc        Get study plan
// route        GET /api/study-plan
// @access      Private
// Sort key for an activity: its date plus the start of its time range (e.g. "7:00 PM - 7:45 PM").
const activityStartTime = (activity) => {
    const day = dayjs(activity.date).format("YYYY-MM-DD");
    const start = (activity.time || '').split(" - ")[0];
    const parsed = dayjs(`${day} ${start}`, "YYYY-MM-DD h:mm A");
    return parsed.isValid() ? parsed.valueOf() : dayjs(activity.date).valueOf();
};

const getStudyPlanList = asyncHandler(async (req, res) => {
    // Only ever list the signed-in user's plans. The :id in the URL is kept for
    // compatibility with the frontend but not trusted.
    const studyPlanList = await StudyPlan.find({ userId: req.user._id }, {
        _id: 1,
        topic: 1,
        studyDuration: 1,
        studyTime: 1,
        studyDays: 1,
        levelOfExpertise: 1,
        totalTimeCommitment: 1,
        dayOverview: 1,
        createdAt: 1,
    }).lean();
    if (!studyPlanList) {
        res.status(204);
        throw new Error('No records')
    }
    const data = await Promise.all(
        studyPlanList.map(async (studyPlan) => {
            let allCompleted = true;
            let allPending = true;
            let isOverdue = false;

            const dayOverviews = await Promise.all(
                studyPlan.dayOverview.map(async (overviewId) => {
                    return await DayOverview.findById(overviewId, {
                        _id: 1,
                        activities: 1,
                    }).lean();
                })
            );

            const validDayOverviews = dayOverviews.filter(overview => overview !== null);

            const activityData = await Promise.all(
                validDayOverviews.flatMap(overview =>
                    overview.activities.map(async (activityId) => {
                        return await Activity.findById(activityId, {
                            _id: 1,
                            isComplete: 1,
                            time: 1,
                            date: 1,
                            type: 1,
                        }).lean();
                    })
                )
            );

            const validActivities = activityData.filter(activity => activity !== null);

            // Progress and next session for the list view (breaks are not counted).
            const sessions = validActivities
                .filter(activity => activity.type !== 'Break')
                .sort((a, b) => activityStartTime(a) - activityStartTime(b));
            const completedSessions = sessions.filter(activity => activity.isComplete).length;
            const next = sessions.find(activity => !activity.isComplete);
            const progress = { completed: completedSessions, total: sessions.length };
            const nextSession = next
                ? { date: next.date, time: next.time, isOverdue: isActivityOverdue(next, getRequestTimeZone(req)) }
                : null;

            validActivities.forEach(activity => {
                if (!activity.isComplete) {
                    allCompleted = false;
                } else {
                    allPending = false;
                }
                if (!activity.isComplete && isActivityOverdue(activity, getRequestTimeZone(req))) {
                    isOverdue = true;
                }
            });

            let studyPlanStatus = 'Pending';
            if (allCompleted) {
                studyPlanStatus = 'Complete';
            } else if (!allPending) {
                studyPlanStatus = 'On Going';
            }
            if (isOverdue) {
                studyPlanStatus = 'Overdue';
            }

            const { dayOverview, ...rest } = studyPlan;
            return {
                ...rest,
                progress,
                nextSession,
                studyPlanStatus
            };
        })
    );

    if (Array.isArray(data) && data.length > 0) {
        res.status(200).json({
            message: '',
            response: data
        });
    } else {
        res.status(204);
        throw new Error('No records')
    }
});

// @desc        Get study plan info
// route        GET /api/study-plan/{id}
// @access      Private
const getStudyPlanInfo = asyncHandler(async (req, res) => {
    const { id } = req.params
    let data = {};
    let studyPlanStatus = 'Pending';

    const studyPlanInfo = await findOwnPlan(id, req.user._id, {
        _id: 1,
        topic: 1,
        studyDuration: 1,
        studyTime: 1,
        levelOfExpertise: 1,
        totalTimeCommitment: 1,
        studyDays: 1,
        assessment: 1,
        learningResources: 1,
        dayOverview: 1
    })
    if (!studyPlanInfo) {
        notFound(res);
    }

    let allCompleted = true;
    let allPending = true;
    let isOverdue = false;
    const dayOverviewInfo = await Promise.all(
        studyPlanInfo.dayOverview.map(async (overviewId) => {
            const dayOverview = await DayOverview.findById(overviewId, {
                _id: 1,
                date: 1,
                duration: 1,
                activities: 1,
            }).lean();

            if (!dayOverview) return null;

            const activityData = await Promise.all(
                dayOverview.activities.map(async (activityId) => {
                    return await Activity.findById(activityId, {
                        _id: 1,
                        isComplete: 1,
                        isDisable: 1,
                        activity: 1,
                        time: 1,
                        date: 1,
                        type: 1,
                    }).lean();
                })
            );
            activityData.forEach(activity => {
                if (!activity.isComplete) {
                    allCompleted = false;
                } else {
                    allPending = false;
                }
                if (!activity.isComplete && isActivityOverdue(activity, getRequestTimeZone(req))) {
                    isOverdue = true;
                    return;
                }
            });

            if (allCompleted) {
                studyPlanStatus = 'Complete';
            } else if (!allPending) {
                studyPlanStatus = 'On Going';
            }
            if (isOverdue) {
                studyPlanStatus = 'Overdue';
            }

            return {
                ...dayOverview,
                activities: activityData,
            };
        })
    );
    if (studyPlanInfo && dayOverviewInfo) {
        data = { ...studyPlanInfo, studyPlanStatus, dayOverview: dayOverviewInfo }
        res.status(200).json({
            message: '',
            response: data
        });
    } else {
        res.status(204);
        throw new Error('No records')
    }
});

// @desc        Update study plan activity
// route        PUT /api/study-plan/{id}
// @access      Private
const updateStudyPlanActivity = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { isComplete, isDisable, nextId } = req.body
    let studyPlanStatus = 'Pending';
    let allCompleted = true;
    let allPending = true;
    let isOverdue = false;

    // Only the plan's owner can update its activities.
    const existing = mongoose.isValidObjectId(id) ? await Activity.findById(id, { studyPlanId: 1 }).lean() : null;
    if (!existing || !(await findOwnPlan(existing.studyPlanId, req.user._id, { _id: 1 }))) {
        res.status(404);
        throw new Error('Activity not found');
    }

    const activity = await Activity.findOneAndUpdate(
        { _id: id },
        { $set: { isComplete, isDisable } },
        { new: true } // Return updated document
    ).lean();
    if (nextId && mongoose.isValidObjectId(nextId)) {
        // The next activity must be in the same plan.
        await Activity.updateOne(
            { _id: nextId, studyPlanId: existing.studyPlanId },
            { $set: { isDisable: false } },
        );
    }
    const activityData = await Activity.find({ studyPlanId: activity.studyPlanId }, {
        _id: 1,
        isComplete: 1,
        isDisable: 1,
        time: 1,
        date: 1,
    }).lean();
    activityData.forEach(activity => {
        if (!activity.isComplete) {
            allCompleted = false;
        } else {
            allPending = false;
        }
        if (!activity.isComplete && isActivityOverdue(activity, getRequestTimeZone(req))) {
            isOverdue = true;
            return;
        }
    });
    if (allCompleted) {
        studyPlanStatus = 'Complete';
    } else if (!allPending) {
        studyPlanStatus = 'On Going';
    }
    if (isOverdue) {
        studyPlanStatus = 'Overdue';
    }

    if (activity) {
        const { _id, dayOverviewId, isDisable } = activity
        res.status(200).json({
            message: 'Activity updated successfully',
            response: {
                _id,
                dayOverviewId,
                isComplete,
                isDisable,
                studyPlanStatus,
            }
        });
    } else {
        res.status(204);
        throw new Error('No records')
    }
})

// @desc        Delete study plan
// route        DELETE /api/study-plan/{id}
// @access      Private
const deleteStudyPlan = asyncHandler(async (req, res) => {
    const { id } = req.params

    const studyPlanExists = await findOwnPlan(id, req.user._id, { _id: 1 });
    if (!studyPlanExists) {
        notFound(res);
    }

    await Promise.all([
        DayOverview.deleteMany({ studyPlanId: id }),
        Activity.deleteMany({ studyPlanId: id })
    ]);
    const studyPlan = await StudyPlan.findByIdAndDelete(id);

    if (studyPlan) {
        res.status(200).json({
            message: 'Study plan deleted successfully'
        });
    } else {
        res.status(204);
        throw new Error('No records')
    }
})

export {
    overLappingStudyPlan,
    addStudyPlan,
    getStudyPlanList,
    getStudyPlanInfo,
    updateStudyPlanActivity,
    deleteStudyPlan,
};