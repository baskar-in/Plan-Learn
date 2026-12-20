import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DatePicker, TimePicker } from 'antd';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import weekday from "dayjs/plugin/weekday";
import updateLocale from "dayjs/plugin/updateLocale";

import { addStudyPlan, AppDispatch, checkStudyPlanOverlap, getGenerateStudyPlan, RootState } from '../../store';
import { AddPlannerDataType, PlanDay, PlannerResponseDataType } from '../../types';
import { convertToHoursAndMinutes, extractFormattedDate, getShortDay } from '../../utilities/commonFunction';
import {
    clearLastSchedule, DATE_FORMAT, daysInRange, datePresets, FIELD_ORDER, GOAL_MAX, loadLastSchedule, MAX_PLAN_DAYS, saveLastSchedule, PlanFormErrors, TIME_FORMAT, TIME_PRESETS,
    timeWarning, TOPIC_MAX, validatePlanForm, windowMinutes,
} from '../../utilities/planForm';
import { formatMinutes, hasResources, toList } from '../../utilities/planUtils';

import Button from '../baseComponents/Button';
import Activities from '../groupComponents/Activities';
import LearningResources from '../groupComponents/LearningResources';
import PlanStats from '../groupComponents/PlanStats';
import CheckList from '../groupComponents/CheckList';
import AILoader from '../baseComponents/AILoader';
import Divider from '../baseComponents/Divider';
import Modal from '../baseComponents/Modal';
import FieldError from '../groupComponents/planForm/FieldError';
import LevelPicker from '../groupComponents/planForm/LevelPicker';
import PlanFormSummary from '../groupComponents/planForm/PlanFormSummary';
import PresetChips from '../groupComponents/planForm/PresetChips';
import StudyDaysPicker from '../groupComponents/planForm/StudyDaysPicker';
import { AddEventIcon } from '../../icons';

dayjs.extend(customParseFormat);
dayjs.extend(weekday);
dayjs.extend(updateLocale);

const { RangePicker: AntRangePicker } = DatePicker;
const { RangePicker: AntTimeRangePicker } = TimePicker;

const AddPlannerPage = () => {
    const { isLoading, isAddPlanLoading, generateStudyPlan } = useSelector((state: RootState) => state?.studyPlanner);
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const location = useLocation();

    // Start with the daily time and study days used last time in this browser, if any.
    const [lastSchedule] = useState(loadLastSchedule);
    const [formDate, setFormDate] = useState<AddPlannerDataType>(() => ({
        topic: "",
        goal: "",
        level: "",
        dateRange: [],
        timeRange: lastSchedule?.timeRange ?? [],
        schedule: lastSchedule?.schedule ?? [],
    }));
    const { topic, goal = "", level, dateRange, timeRange, schedule } = formDate;
    const [showRemembered, setShowRemembered] = useState(!!lastSchedule);
    const [data, setData] = useState<PlannerResponseDataType>({
        topic: '',
        levelOfExpertise: '',
        studyDuration: '',
        studyTime: '',
        studyDays: [],
        totalTimeCommitment: '',
        significance: '',
        applications: [],
        learningObjectives: [],
        dayOverview: [],
        learningResources: {},
        assessment: {
            methods: [],
            frequency: ''
        },
        adjustments: [],
    })
    const [activitiesData, setActivitiesData] = useState<PlanDay[]>([]);
    const [isGenerate, setIsGenerate] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    // Field messages appear after the first Generate attempt, then update as the user fixes things.
    const [showErrors, setShowErrors] = useState(false);
    const [overlap, setOverlap] = useState('');
    const formRef = useRef<HTMLFormElement>(null);

    const errors: PlanFormErrors = useMemo(() => validatePlanForm(formDate), [formDate]);
    const visibleErrors: PlanFormErrors = showErrors ? errors : {};
    const availableDays = useMemo(() => daysInRange(dateRange), [dateRange]);
    const minutes = windowMinutes(timeRange);
    const presetsForDates = useMemo(() => datePresets(), []);
    const update = (patch: Partial<AddPlannerDataType>) => setFormDate((prev) => ({ ...prev, ...patch }));
    const clearRemembered = () => {
        clearLastSchedule();
        update({ timeRange: [], schedule: [] });
        setShowRemembered(false);
    };

    // Early warning: once dates, time and days are valid, check for clashes with the user's saved plans.
    useEffect(() => {
        setOverlap('');
        if (!userInfo?.id || errors.dateRange || errors.timeRange || errors.schedule) return;
        const timer = setTimeout(async () => {
            const message = await checkStudyPlanOverlap({ dateRange, timeRange, schedule: getShortDay(schedule) });
            setOverlap(message);
        }, 600);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userInfo?.id, dateRange, timeRange, schedule]);

    useEffect(() => {
        const plan = generateStudyPlan?.personalizedStudyPlan;
        if (plan) {
            const { userProfile, topicOverview, learningObjectives = [], studySchedule, learningResources = {}, assessment, adjustments } = plan;
            const [start, end] = extractFormattedDate(userProfile?.studyDuration ?? '');

            const newData: PlannerResponseDataType = {
                topic: topicOverview?.topic ?? '',
                levelOfExpertise: userProfile?.levelOfExpertise ?? '',
                studyDuration: `${start && end ? `${start} - ${end}` : ''}`,
                studyTime: userProfile?.studyTime ?? '',
                studyDays: getShortDay(userProfile?.studyDays ?? []),
                totalTimeCommitment: convertToHoursAndMinutes(userProfile?.totalTimeCommitment ?? ''),
                significance: topicOverview?.significance ?? '',
                applications: toList(topicOverview?.applications),
                learningObjectives: toList(learningObjectives),
                dayOverview: studySchedule?.dayOverview ?? [],
                learningResources,
                assessment: {
                    methods: toList(assessment?.methods),
                    frequency: assessment?.frequency ?? ''
                },
                adjustments: toList(adjustments?.guidance)
            }
            setData(newData)
            setIsGenerate(true);
        }
    }, [generateStudyPlan])
    useEffect(() => {
        if (data?.dayOverview) setActivitiesData([...data.dayOverview]);
    }, [data])

    const addPlan = () => {
        if (userInfo?.id && data) {
            // These parts are shown only while generating; they aren't saved with the plan.
            const filteredData: Partial<PlannerResponseDataType> = { ...data };
            delete filteredData.significance;
            delete filteredData.applications;
            delete filteredData.learningObjectives;
            delete filteredData.adjustments;
            const finalData = {
                ...(filteredData as Omit<PlannerResponseDataType, "significance" | "applications" | "learningObjectives" | "adjustments">),
                dayOverview: activitiesData,
                userId: userInfo?.id
            }
            dispatch(addStudyPlan(finalData, navigate))
        } else {
            setIsModalOpen(true);
        }
    }
    // Moves focus to the first field that needs attention.
    const focusFirstError = (errs: PlanFormErrors) => {
        const field = FIELD_ORDER.find((f) => errs[f]);
        const selector = {
            topic: '#topic',
            goal: '#goal',
            level: 'input[name="level"]',
            dateRange: '#study-dates',
            timeRange: '#daily-time',
            schedule: 'button[data-day]:not(:disabled)',
        }[field || 'topic'];
        const el = formRef.current?.querySelector<HTMLElement>(selector);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus({ preventScroll: true });
    };

    const hasSignificance = !!data.significance?.trim();
    const hasApplications = data.applications.length > 0;
    const hasAssessment = data.assessment.methods.length > 0;
    const hasGuidance = data.adjustments.length > 0;

    const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (Object.keys(errors).length > 0) {
            setShowErrors(true);
            focusFirstError(errors);
            return;
        }
        saveLastSchedule({ timeRange, schedule });
        const cleanGoal = goal.trim();
        const planInput: AddPlannerDataType = { ...formDate, topic: formDate.topic.trim(), goal: cleanGoal || undefined };
        const data = {
            ...planInput,
            userId: userInfo?.id || null,
            schedule: getShortDay(planInput.schedule),
        };
        dispatch(getGenerateStudyPlan(planInput, data));
    }
    return (
        <>
            <div className="pb-16">
                {/* Hero */}
                <div className="banner-section relative isolate overflow-hidden">
                    <div className="img absolute inset-0 -z-20 bg-[url('/planning.jpg')] bg-cover bg-center"></div>
                    <div className="color absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-brand-900/60"></div>
                    <div className="page-container pb-28 pt-14 text-white sm:pb-32 sm:pt-20">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-100 ring-1 ring-inset ring-white/20 backdrop-blur">
                            <span className="h-1.5 w-1.5 rounded-full bg-brand-300" />
                            AI study planner
                        </span>
                        <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl">Plan smarter, achieve faster with Gemini AI</h1>
                        <p className="mt-4 max-w-xl text-base text-slate-200 sm:text-lg">Tell us what you want to learn and when you're free. We'll build a personalised plan you can follow day by day.</p>
                    </div>
                </div>

                {/* Form */}
                <div className="page-container relative z-10 -mt-16 sm:-mt-20">
                    <div className="card surface p-5 sm:p-8">
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold text-slate-900">Plan details</h2>
                            <p className="mt-1 text-sm text-slate-500">Tell us what you want to learn and when you can study.</p>
                        </div>
                        <form ref={formRef} onSubmit={submitHandler} noValidate>
                            <div className="grid grid-cols-1 gap-x-6 gap-y-6 lg:grid-cols-2">
                                {/* What */}
                                <div className="lg:col-span-2">
                                    <div className="flex items-baseline justify-between gap-3">
                                        <label htmlFor="topic" className="form-label">What do you want to learn?</label>
                                        <span className={`text-xs tabular-nums ${topic.length > TOPIC_MAX ? 'font-semibold text-red-600' : 'text-slate-400'}`} aria-hidden="true">
                                            {topic.length}/{TOPIC_MAX}
                                        </span>
                                    </div>
                                    <input
                                        className={`form-input ${visibleErrors.topic ? '!border-red-400 focus:!ring-red-100' : ''}`}
                                        type="text"
                                        name="topic"
                                        id="topic"
                                        maxLength={TOPIC_MAX + 20}
                                        autoComplete="off"
                                        placeholder="e.g. React hooks, Spanish basics, Statistics"
                                        aria-invalid={!!visibleErrors.topic}
                                        aria-describedby="topic-error"
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ topic: e.target.value })}
                                        value={topic}
                                    />
                                    <FieldError id="topic-error" message={visibleErrors.topic} />
                                </div>

                                <div className="lg:col-span-2">
                                    <div className="flex items-baseline justify-between gap-3">
                                        <label htmlFor="goal" className="form-label">
                                            What's your goal? <span className="font-normal text-slate-400">(optional)</span>
                                        </label>
                                        <span className={`text-xs tabular-nums ${goal.length > GOAL_MAX ? 'font-semibold text-red-600' : 'text-slate-400'}`} aria-hidden="true">
                                            {goal.length}/{GOAL_MAX}
                                        </span>
                                    </div>
                                    <input
                                        className={`form-input ${visibleErrors.goal ? '!border-red-400 focus:!ring-red-100' : ''}`}
                                        type="text"
                                        name="goal"
                                        id="goal"
                                        maxLength={GOAL_MAX + 20}
                                        autoComplete="off"
                                        placeholder="e.g. Pass a certification exam, build a portfolio project"
                                        aria-invalid={!!visibleErrors.goal}
                                        aria-describedby="goal-help goal-error"
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => update({ goal: e.target.value })}
                                        value={goal}
                                    />
                                    <p id="goal-help" className="mt-1.5 text-xs text-slate-500">Helps shape the objectives and sessions around what you want to achieve.</p>
                                    <FieldError id="goal-error" message={visibleErrors.goal} />
                                </div>

                                <div className="lg:col-span-2">
                                    <LevelPicker value={level} onChange={(value) => update({ level: value })} error={visibleErrors.level} />
                                    <FieldError id="level-error" message={visibleErrors.level} />
                                </div>

                                {/* When */}
                                {showRemembered && (
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 ring-1 ring-inset ring-slate-200 lg:col-span-2">
                                        <span>Daily time and study days are filled in from your last plan.</span>
                                        <button type="button" onClick={clearRemembered} className="font-semibold text-brand-700 underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 rounded">
                                            Clear
                                        </button>
                                    </div>
                                )}
                                <div>
                                    <label htmlFor="study-dates" className="form-label">Study dates</label>
                                    <AntRangePicker
                                        id="study-dates"
                                        className={`date-field w-full`}
                                        format={DATE_FORMAT}
                                        placeholder={['Start date', 'End date']}
                                        status={visibleErrors.dateRange ? 'error' : undefined}
                                        onChange={(_value: [Dayjs | null, Dayjs | null] | null, dateString: [string, string]) => {
                                            update({ dateRange: dateString && dateString[0] ? dateString : [] })
                                        }}
                                        minDate={dayjs(dayjs().format(DATE_FORMAT), DATE_FORMAT)}
                                        // Keep plans within 1 year once the first date is picked.
                                        disabledDate={(current: Dayjs, info?: { from?: Dayjs }) =>
                                            !!info?.from && Math.abs(current.diff(info.from, 'day')) > MAX_PLAN_DAYS}
                                        value={
                                            Array.isArray(dateRange) && dateRange.length === 2 && dateRange[0] && dateRange[1] ?
                                                [dayjs(dateRange[0], DATE_FORMAT), dayjs(dateRange[1], DATE_FORMAT)] : [null, null]
                                        }
                                        inputReadOnly={true}
                                    />
                                    <PresetChips
                                        label="Quick picks for study dates"
                                        presets={presetsForDates.map((p) => ({
                                            label: p.label,
                                            active: dateRange[0] === p.value[0] && dateRange[1] === p.value[1],
                                            onClick: () => update({ dateRange: p.value }),
                                        }))}
                                    />
                                    <p className="mt-1.5 text-xs text-slate-500">Starts today or later · up to 1 year.</p>
                                    <FieldError id="dates-error" message={visibleErrors.dateRange} />
                                </div>

                                <div>
                                    <label htmlFor="daily-time" className="form-label">Daily time window</label>
                                    <AntTimeRangePicker
                                        id="daily-time"
                                        className={`time-field w-full`}
                                        format={TIME_FORMAT}
                                        use12Hours
                                        placeholder={['From', 'To']}
                                        status={visibleErrors.timeRange ? 'error' : undefined}
                                        needConfirm={false}
                                        minuteStep={15}
                                        onChange={(_value: [Dayjs | null, Dayjs | null] | null, timeString: [string, string]) => {
                                            update({ timeRange: timeString && timeString[0] ? timeString : [] })
                                        }}
                                        value={
                                            Array.isArray(timeRange) && timeRange.length === 2 && timeRange[0] && timeRange[1] ?
                                                [dayjs(timeRange[0], TIME_FORMAT), dayjs(timeRange[1], TIME_FORMAT)] : [null, null]
                                        }
                                        inputReadOnly={true}
                                    />
                                    <PresetChips
                                        label="Quick picks for daily time"
                                        presets={TIME_PRESETS.map((p) => ({
                                            label: p.label,
                                            hint: p.hint,
                                            active: timeRange[0] === p.value[0] && timeRange[1] === p.value[1],
                                            onClick: () => update({ timeRange: p.value }),
                                        }))}
                                    />
                                    <p className="mt-1.5 text-xs text-slate-500">
                                        {minutes !== null && minutes > 0 ? `${formatMinutes(minutes)} a day` : 'At least 15 minutes a day.'}
                                    </p>
                                    {!visibleErrors.timeRange && timeWarning(timeRange) && (
                                        <p className="mt-1 text-xs font-medium text-amber-700">{timeWarning(timeRange)}</p>
                                    )}
                                    <FieldError id="time-error" message={visibleErrors.timeRange} />
                                </div>

                                <div className="lg:col-span-2">
                                    <StudyDaysPicker
                                        value={schedule}
                                        onChange={(days) => update({ schedule: days })}
                                        available={availableDays}
                                        error={visibleErrors.schedule}
                                    />
                                    <FieldError id="schedule-error" message={visibleErrors.schedule} />
                                </div>

                                <div className="lg:col-span-2">
                                    <PlanFormSummary dateRange={dateRange} timeRange={timeRange} schedule={schedule} overlap={overlap} />
                                </div>
                            </div>
                            <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
                                <p className="text-xs text-slate-500 sm:text-sm">
                                    {showErrors && Object.keys(errors).length > 0
                                        ? `${Object.keys(errors).length} field${Object.keys(errors).length === 1 ? ' needs' : 's need'} attention.`
                                        : 'You can review the plan before saving it.'}
                                </p>
                                <Button
                                    type='Submit'
                                    className='btn-primary h-12 px-6 text-base'
                                    loading={isLoading}
                                >
                                    Generate study plan
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Generated plan */}
                {
                    isLoading ?
                        <AILoader /> :
                        isGenerate && data && Object.keys(data).length > 0 &&
                        <div className="page-container mt-10">
                            <div className="card surface animate-fade-up overflow-hidden">
                                <div className="study-plan-header flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-brand-50 via-white to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Your study plan</p>
                                        <h1 className='mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl'>{data?.topic}</h1>
                                    </div>
                                    <Button
                                        className='btn-primary h-11 flex-none px-5'
                                        onClick={addPlan}
                                        loading={isAddPlanLoading}
                                        icon={<AddEventIcon className='h-5 w-5' />}
                                    >
                                        Save to my plans
                                    </Button>
                                </div>
                                <div className="space-y-10 p-5 sm:p-8">
                                    <PlanStats
                                        studyDuration={data?.studyDuration}
                                        studyTime={data?.studyTime}
                                        studyDays={data?.studyDays}
                                        levelOfExpertise={data?.levelOfExpertise}
                                        totalTimeCommitment={data?.totalTimeCommitment}
                                    />
                                    {/* Each section shows only when the AI sent something for it. */}
                                    {(hasSignificance || hasApplications) && (
                                        <div className={`significance grid gap-4 ${hasSignificance && hasApplications ? 'lg:grid-cols-3' : ''}`}>
                                            {hasSignificance && (
                                                <div className={hasApplications ? 'lg:col-span-2' : ''}>
                                                    <Divider>Why it matters</Divider>
                                                    <p className='text-sm leading-relaxed text-slate-700 sm:text-base'>{data.significance}</p>
                                                </div>
                                            )}
                                            {hasApplications && (
                                                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                                                    <p className="text-sm font-semibold text-slate-900">Applications</p>
                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {data.applications.map((app, index) => (
                                                            <span key={index} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">{app}</span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    {data.learningObjectives.length > 0 && (
                                        <div className="learning-objectives">
                                            <Divider>Learning objectives</Divider>
                                            <CheckList items={data.learningObjectives} />
                                        </div>
                                    )}
                                    {activitiesData.length > 0 && (
                                        <div className="study-schedule">
                                            <Divider>Schedule</Divider>
                                            <Activities activityOverview={activitiesData} />
                                        </div>
                                    )}
                                    {hasResources(data.learningResources) && (
                                        <div className="learning-resources">
                                            <LearningResources learningResources={data.learningResources} />
                                        </div>
                                    )}
                                    {(hasAssessment || hasGuidance) && (
                                        <div className={`grid gap-10 ${hasAssessment && hasGuidance ? 'lg:grid-cols-2' : ''}`}>
                                            {hasAssessment && (
                                                <div className="assessment">
                                                    <Divider>Assessment</Divider>
                                                    <CheckList items={data.assessment.methods} />
                                                </div>
                                            )}
                                            {hasGuidance && (
                                                <div className="guidance">
                                                    <Divider>Guidance</Divider>
                                                    <CheckList items={data.adjustments} />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex flex-col items-center gap-3 rounded-xl bg-slate-50 p-6 text-center sm:flex-row sm:justify-between sm:text-left">
                                        <p className="text-sm font-medium text-slate-700">Happy with this plan? Save it to track your progress.</p>
                                        <Button
                                            className='btn-primary h-11 px-5'
                                            onClick={addPlan}
                                            loading={isAddPlanLoading}
                                        >
                                            Save to my plans
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                }
            </div>
            <Modal
                isModalOpen={isModalOpen}
                onSubmit={() => null}
                OnCancel={() => setIsModalOpen(!isModalOpen)}
                closable={false}
                footer={false}
            >
                <div className="flex flex-col items-center px-2 py-4 text-center">
                    {/* Plain image file: downloaded only when this dialog opens, not with the app's JavaScript. */}
                    <img
                        src="/auth-illustration.svg"
                        alt=""
                        width={260}
                        height={217}
                        loading="lazy"
                        decoding="async"
                        className='h-[160px] w-[220px] object-contain md:h-[180px] md:w-[260px]'
                    />
                    <h3 className='mt-4 text-lg font-semibold text-slate-900'>Sign in to save your plan</h3>
                    <p className="mt-1 text-sm text-slate-500">Create a free account or sign in to keep this plan and track your progress.</p>
                    <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                        <Button
                            className='btn-secondary h-10 px-5'
                            onClick={() => setIsModalOpen(false)}
                        >
                            Not now
                        </Button>
                        <Button
                            className='btn-primary h-10 px-5'
                            onClick={() => navigate('/sign-in', { state: { from: location.pathname } })}
                        >
                            Sign in
                        </Button>
                    </div>
                </div>
            </Modal>
        </>
    )
}

export default AddPlannerPage
