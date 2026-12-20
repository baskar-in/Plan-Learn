import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Select as AntSelect, DatePicker, TimePicker } from 'antd';
import { toast } from 'react-toastify';
import dayjs, { Dayjs } from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import weekday from "dayjs/plugin/weekday";
import updateLocale from "dayjs/plugin/updateLocale";

import { addStudyPlan, AppDispatch, getGenerateStudyPlan, RootState } from '../../store';
import { AddPlannerDataType, PlannerResponseDataType } from '../../types';
import { daysOptions, expertiseLevelOptions } from '../../utilities/constants';
import { convertToHoursAndMinutes, extractFormattedDate, getShortDay } from '../../utilities/commonFunction';

import Button from '../baseComponents/Button';
import Activities from '../groupComponents/Activities';
import LearningResources from '../groupComponents/LearningResources';
import PlanStats from '../groupComponents/PlanStats';
import CheckList from '../groupComponents/CheckList';
import AILoader from '../baseComponents/AILoader';
import Divider from '../baseComponents/Divider';
import Modal from '../baseComponents/Modal';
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

    const initialValues: AddPlannerDataType = {
        topic: "",
        level: "",
        dateRange: [],
        timeRange: [],
        schedule: [],
    }
    const [formDate, setFormDate] = useState(initialValues);
    const { topic, level, dateRange, timeRange, schedule } = formDate;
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
    const [activitiesData, setActivitiesData] = useState<{ [key: string]: any; }[]>([]);
    const [isGenerate, setIsGenerate] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        if (generateStudyPlan['personalizedStudyPlan']) {
            const { userProfile, topicOverview, learningObjectives, studySchedule: { dayOverview }, learningResources, assessment: { methods, frequency }, adjustments: { guidance } } = generateStudyPlan?.personalizedStudyPlan;
            const [start, end] = extractFormattedDate(userProfile?.studyDuration);

            const newData = {
                topic: topicOverview?.topic,
                levelOfExpertise: userProfile?.levelOfExpertise,
                studyDuration: `${start && end ? `${start} - ${end}` : ''}`,
                studyTime: userProfile?.studyTime,
                studyDays: getShortDay(userProfile?.studyDays),
                totalTimeCommitment: convertToHoursAndMinutes(userProfile?.totalTimeCommitment),
                significance: topicOverview?.significance,
                applications: topicOverview?.applications,
                learningObjectives,
                dayOverview,
                learningResources,
                assessment: {
                    methods,
                    frequency
                },
                adjustments: guidance
            }
            setData(newData)
            setIsGenerate(true);
        }
    }, [generateStudyPlan])
    useEffect(() => {
        data && data.dayOverview && setActivitiesData([...data.dayOverview])
    }, [data])

    const addPlan = () => {
        if (userInfo?.id && data) {
            const { significance, applications, learningObjectives, adjustments, ...filteredData } = data;
            const finalData: Omit<PlannerResponseDataType, "significance" | "applications" | "learningObjectives" | "adjustments"> = {
                ...filteredData,
                dayOverview: activitiesData,
                userId: userInfo?.id
            }
            dispatch(addStudyPlan(finalData, navigate))
        } else {
            setIsModalOpen(true);
        }
    }
    const submitHandler = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const isFormValid = Object.values(formDate).every((value) => {
            if (Array.isArray(value) && value.length === 0) {
                return false;
            }
            if (value === "") {
                return false;
            }
            return true;
        });
        if (!isFormValid) {
            toast.error("Please fill all the fields");
            return;
        } else {
            const data = {
                ...formDate,
                userId: userInfo?.id || null,
                schedule: formDate?.schedule ? getShortDay(formDate.schedule) : []
            }
            dispatch(getGenerateStudyPlan(formDate, data));
        }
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
                            <p className="mt-1 text-sm text-slate-500">All fields are required.</p>
                        </div>
                        <form onSubmit={submitHandler}>
                            <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                                <div className="sm:col-span-2 lg:col-span-1">
                                    <label htmlFor="topic" className="form-label">What do you want to learn?</label>
                                    <input
                                        className="form-input"
                                        type="text"
                                        name="topic"
                                        id="topic"
                                        placeholder="e.g. React hooks, Spanish basics, Statistics"
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                            const { value } = e.target;
                                            setFormDate({ ...formDate, topic: value })
                                        }}
                                        value={topic}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Your current level</label>
                                    <AntSelect
                                        className={`select-field w-full`}
                                        placeholder={"Select level"}
                                        onChange={(value: string) => {
                                            setFormDate({ ...formDate, level: value })
                                        }}
                                        options={expertiseLevelOptions}
                                        value={level ? level : null}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Study dates</label>
                                    <AntRangePicker
                                        className={`date-field w-full`}
                                        format={"DD-MM-YYYY"}
                                        placeholder={['Start date', 'End date']}
                                        onChange={(_value: [Dayjs | null, Dayjs | null] | null, dateString: [string, string]) => {
                                            setFormDate({ ...formDate, dateRange: dateString })
                                        }}
                                        minDate={dayjs(dayjs().format("DD-MM-YYYY"), "DD-MM-YYYY")}
                                        value={
                                            Array.isArray(dateRange) && dateRange.length === 2 && dateRange[0] && dateRange[1] ?
                                                [dayjs(dateRange[0], 'DD-MM-YYYY'), dayjs(dateRange[1], 'DD-MM-YYYY')] : [null, null]
                                        }
                                        inputReadOnly={true}
                                    />
                                </div>
                                <div>
                                    <label className="form-label">Daily time window</label>
                                    <AntTimeRangePicker
                                        className={`time-field w-full`}
                                        format={'hh:mm A'}
                                        placeholder={['From', 'To']}
                                        needConfirm={false}
                                        minuteStep={5}
                                        onChange={(_value: [Dayjs | null, Dayjs | null] | null, timeString: [string, string]) => {
                                            setFormDate({ ...formDate, timeRange: timeString })
                                        }}
                                        value={
                                            Array.isArray(timeRange) && timeRange.length === 2 && timeRange[0] && timeRange[1] ?
                                                [dayjs(timeRange[0], 'hh:mm A'), dayjs(timeRange[1], 'hh:mm A')] : [null, null]
                                        }
                                        inputReadOnly={true}
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="form-label">Study days</label>
                                    <AntSelect
                                        className={`select-field w-full`}
                                        mode={"multiple"}
                                        placeholder={"Pick the days you can study"}
                                        onChange={(value: string[]) => {
                                            setFormDate({ ...formDate, schedule: value })
                                        }}
                                        allowClear={true}
                                        options={daysOptions}
                                        value={schedule ? schedule : null}
                                    />
                                </div>
                            </div>
                            <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
                                <p className="text-xs text-slate-500 sm:text-sm">You can review the plan before saving it.</p>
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
                                    <div className="significance grid gap-4 lg:grid-cols-3">
                                        <div className="lg:col-span-2">
                                            <Divider>Why it matters</Divider>
                                            <p className='text-sm leading-relaxed text-slate-700 sm:text-base'>{data?.significance}</p>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                                            <p className="text-sm font-semibold text-slate-900">Applications</p>
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                {
                                                    data?.applications && Array.isArray(data.applications) ?
                                                        data.applications.map((app, index) => (
                                                            <span key={index} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">{app}</span>
                                                        )) :
                                                        <span className="text-sm text-slate-700">{data.applications}</span>
                                                }
                                            </div>
                                        </div>
                                    </div>
                                    <div className="learning-objectives">
                                        <Divider>Learning objectives</Divider>
                                        <CheckList items={data?.learningObjectives} />
                                    </div>
                                    <div className="study-schedule">
                                        <Divider>Schedule</Divider>
                                        <Activities activityOverview={activitiesData} />
                                    </div>
                                    <div className="learning-resources">
                                        <LearningResources learningResources={data?.learningResources} />
                                    </div>
                                    <div className="grid gap-10 lg:grid-cols-2">
                                        <div className="assessment">
                                            <Divider>Assessment</Divider>
                                            <CheckList items={data?.assessment?.methods} />
                                        </div>
                                        <div className="guidance">
                                            <Divider>Guidance</Divider>
                                            <CheckList items={data?.adjustments} />
                                        </div>
                                    </div>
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
