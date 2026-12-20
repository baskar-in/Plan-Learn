import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux"
import dayjs from 'dayjs';
import customParseFormat from "dayjs/plugin/customParseFormat";
import weekday from "dayjs/plugin/weekday";
import updateLocale from "dayjs/plugin/updateLocale";

import { AppDispatch, deleteStudyPlan, getStudyPlanInfo, RootState, updateActivity } from "../../store";
import { activityTypeClass, classNames, getShortDay } from "../../utilities/commonFunction";
import { InfoDataType } from "../../types";

import LearningResources from "../groupComponents/LearningResources";
import PlanStats from "../groupComponents/PlanStats";
import CheckList from "../groupComponents/CheckList";
import DayHeading from "../groupComponents/DayHeading";
import Badge from "../baseComponents/Badge";
import Button from "../baseComponents/Button";
import Divider from "../baseComponents/Divider";
import Modal from "../baseComponents/Modal";
import PlannerInfoLoader from "../../skeletonLoaders/PlannerInfoLoader";
import { BackIcon, CheckBoxIcon, DeleteIcon } from "../../icons";
import { hasResources, toList } from "../../utilities/planUtils";

dayjs.extend(customParseFormat);
dayjs.extend(weekday);
dayjs.extend(updateLocale);

const PlannerInfoPage = () => {
    const { isStudyPlanInfoLoading, studyPlanInfo } = useSelector((state: RootState) => state?.studyPlanner);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { id } = useParams();

    const [infoData, setInfoData] = useState<InfoDataType>({
        _id: '',
        topic: '',
        levelOfExpertise: '',
        studyDuration: '',
        studyTime: '',
        studyDays: [],
        totalTimeCommitment: '',
        dayOverview: [],
        learningResources: {},
        assessment: {
            methods: [],
        },
        studyPlanStatus: ''
    })
    const [activities, setActivities] = useState<Record<string, { isComplete: boolean; isDisable: boolean }>>({});
    const [status, setStatus] = useState('')
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    useEffect(() => {
        if (id) dispatch(getStudyPlanInfo(id));
    }, [dispatch, id])
    useEffect(() => {
        if (studyPlanInfo) {
            const { _id, topic, levelOfExpertise, studyDuration, studyTime, studyDays, totalTimeCommitment, dayOverview, learningResources, assessment: { methods }, studyPlanStatus } = studyPlanInfo;

            const [start, end] = studyDuration.split(" - ");
            const formattedStart = dayjs(start, "MMM D, YYYY").format("MMM D, YYYY");
            const formattedEnd = dayjs(end, "MMM D, YYYY").format("MMM D, YYYY");

            const newData = {
                _id,
                topic,
                levelOfExpertise,
                studyDuration: `${formattedStart} - ${formattedEnd}`,
                studyTime,
                studyDays: getShortDay(studyDays),
                totalTimeCommitment,
                dayOverview: Array.isArray(dayOverview) ? dayOverview : [],
                learningResources: learningResources && Object.entries(learningResources).length > 0 ? learningResources : {},
                assessment: {
                    methods,
                },
                studyPlanStatus
            };
            setInfoData(newData)
        }
    }, [studyPlanInfo])
    useEffect(() => {
        if (infoData && infoData?.dayOverview) {
            const newActivities: Record<string, { isComplete: boolean; isDisable: boolean }> = {};

            infoData.dayOverview.forEach((day) => {
                day.activities.forEach((activity: {
                    _id: string;
                    isComplete: boolean;
                    isDisable: boolean;
                }) => {
                    newActivities[activity._id] = {
                        isComplete: activity.isComplete,
                        isDisable: activity.isDisable
                    }
                });
            });

            setActivities(newActivities);
            setStatus(infoData.studyPlanStatus);
        }
    }, [infoData]);
    // Progress is derived from the existing activity state (breaks are not counted).
    const trackable = (infoData?.dayOverview || []).flatMap((day) =>
        (day?.activities || []).filter((a: { type: string }) => a.type !== 'Break')
    );
    // The first unfinished activity is always tickable. Older plans whose first item was a
    // break were saved with every activity locked, which made them impossible to start.
    const firstOpenId = Object.entries(activities).find(([, a]) => !a.isComplete)?.[0];
    const completedCount = trackable.filter((a: { _id: string }) => activities[a._id]?.isComplete).length;
    const progress = trackable.length > 0 ? Math.round((completedCount / trackable.length) * 100) : 0;

    return (
        <div className="page-container py-8 sm:py-10">
            {
                isStudyPlanInfoLoading ?
                    <PlannerInfoLoader />
                    :
                    <div className="card surface animate-fade-up overflow-hidden">
                        <div className="border-b border-slate-100 bg-gradient-to-r from-brand-50 via-white to-white p-5 sm:p-8">
                            <div className="flex items-start justify-between gap-4">
                                <div className="flex min-w-0 items-start gap-3">
                                    <button
                                        type="button"
                                        className="icon-btn -ml-2 flex-none"
                                        aria-label="Back to my plans"
                                        onClick={() => {
                                            navigate('/my-plans')
                                        }}
                                    >
                                        <BackIcon className="h-5 w-5" />
                                    </button>
                                    <div className="min-w-0">
                                        <Badge>{status}</Badge>
                                        <h1 className='mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl'>{infoData?.topic}</h1>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    className="icon-btn icon-btn-danger flex-none"
                                    aria-label="Delete study plan"
                                    onClick={() => setIsDeleteModalOpen(true)}
                                >
                                    <DeleteIcon className="h-5 w-5" />
                                </button>
                            </div>
                            {
                                trackable.length > 0 &&
                                <div className="mt-6 sm:ml-11">
                                    <div className="mb-2 flex items-center justify-between text-sm">
                                        <span className="font-medium text-slate-700">Progress</span>
                                        <span className="font-semibold tabular-nums text-slate-900">{completedCount} of {trackable.length} activities · {progress}%</span>
                                    </div>
                                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                                        <div className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-500" style={{ width: `${progress}%` }} />
                                    </div>
                                </div>
                            }
                        </div>
                        <div className="space-y-10 p-5 sm:p-8">
                            <PlanStats
                                studyDuration={infoData?.studyDuration}
                                studyTime={infoData?.studyTime}
                                studyDays={infoData?.studyDays}
                                levelOfExpertise={infoData?.levelOfExpertise}
                                totalTimeCommitment={infoData?.totalTimeCommitment}
                            />
                            <div className="study-schedule">
                                <Divider>Schedule</Divider>
                                <p className="-mt-2 mb-4 text-sm text-slate-500">Tick each activity when you finish it. The next one unlocks automatically.</p>
                                <div className="grid gap-4">
                                    {
                                        infoData?.dayOverview && infoData.dayOverview.map((day, key) => (
                                            <div key={key} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                                                <DayHeading date={day?.date} index={key} />
                                                <ul role="list" className="space-y-4">
                                                    {
                                                        Object.entries(activities).length > 0 &&
                                                        Object.keys(activities).map((id, index) => {
                                                            const endActivity = day.activities.find((activity: { _id: string }) => activity._id === Object.entries(activities)?.[`${(index + 1)}`]?.[0]);
                                                            const foundActivity = day.activities.find((activity: { _id: string }) => activity._id === id);
                                                            if (!foundActivity) return null;
                                                            const { _id, activity, type, time } = foundActivity;
                                                            const [startTime, endTime] = time.split(" - ").map((time: string) => dayjs(time, "h:mm A"));
                                                            const duration = endTime?.diff(startTime, 'minute');
                                                            const isComplete = activities[_id].isComplete;
                                                            const isDisable = activities[_id].isDisable && _id !== firstOpenId;
                                                            return (type !== 'Break' &&
                                                                <li key={index} className="relative flex gap-x-4">
                                                                    <div
                                                                        className={classNames(
                                                                            !endActivity ? 'h-6' : '-bottom-4',
                                                                            'absolute top-0 left-0 flex w-6 justify-center',
                                                                        )}
                                                                    >
                                                                        <div className={`w-px ${isComplete ? 'bg-brand-400' : 'bg-slate-200'} `} />
                                                                    </div>
                                                                    <div className="relative flex size-6 flex-none items-center justify-center bg-white">
                                                                        <div className="flex h-6 shrink-0 items-center">
                                                                            <div className="group grid size-5 grid-cols-1">
                                                                                <input
                                                                                    name="isComplete"
                                                                                    type="checkbox"
                                                                                    aria-label={`Mark "${activity}" as complete`}
                                                                                    className="col-start-1 row-start-1 appearance-none rounded-md border border-slate-300 bg-white transition checked:border-brand-600 checked:bg-brand-600 indeterminate:border-brand-600 indeterminate:bg-brand-600 hover:border-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:border-slate-200 disabled:bg-slate-100 disabled:checked:border-brand-200 disabled:checked:bg-brand-50 forced-colors:appearance-auto cursor-pointer disabled:cursor-not-allowed"
                                                                                    checked={isComplete}
                                                                                    disabled={isDisable}
                                                                                    onChange={() => {
                                                                                        const params = {
                                                                                            id: _id,
                                                                                        }
                                                                                        const body = {
                                                                                            isComplete: true,
                                                                                            isDisable: true,
                                                                                            nextId: ''
                                                                                        }
                                                                                        const entries = Object.entries(activities);
                                                                                        const currentIndex = entries.findIndex(([key]) => key === _id);
                                                                                        if (currentIndex !== -1 && currentIndex + 1 < entries.length) {
                                                                                            const nextKey = entries[currentIndex + 1][0];
                                                                                            setActivities({
                                                                                                ...activities,
                                                                                                [_id]: {
                                                                                                    isComplete: true,
                                                                                                    isDisable: true,
                                                                                                },
                                                                                                [nextKey]: {
                                                                                                    isComplete: false,
                                                                                                    isDisable: false,
                                                                                                }
                                                                                            })
                                                                                            body['nextId'] = nextKey
                                                                                        } else {
                                                                                            setActivities({
                                                                                                ...activities,
                                                                                                [_id]: {
                                                                                                    isComplete: true,
                                                                                                    isDisable: true,
                                                                                                }
                                                                                            })
                                                                                        }
                                                                                        dispatch(updateActivity(params, body, setStatus));
                                                                                    }}
                                                                                />
                                                                                <CheckBoxIcon />
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className={`min-w-0 flex-1 ${isDisable && !isComplete ? 'opacity-60' : ''}`}>
                                                                        <div className="mb-1 flex flex-wrap items-center gap-2">
                                                                            <p className="text-sm font-semibold tabular-nums text-slate-900">{time}</p>
                                                                            {!Number.isNaN(duration) && <span className="chip">{duration} min</span>}
                                                                            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${activityTypeClass(type)}`}>{type}</span>
                                                                            {isComplete && <span className="text-xs font-semibold text-emerald-600">Done</span>}
                                                                        </div>
                                                                        <p className={`text-sm leading-relaxed sm:text-[15px] ${isComplete ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-600'}`}>
                                                                            {activity}
                                                                        </p>
                                                                    </div>
                                                                </li>
                                                            )
                                                        })
                                                    }
                                                </ul>
                                            </div>
                                        ))
                                    }
                                </div>
                            </div>
                            {hasResources(infoData?.learningResources) && (
                                <div className="learning-resources">
                                    <LearningResources learningResources={infoData.learningResources} />
                                </div>
                            )}
                            {toList(infoData?.assessment?.methods).length > 0 && (
                                <div className="assessment">
                                    <Divider>Assessment</Divider>
                                    <CheckList items={toList(infoData.assessment.methods)} />
                                </div>
                            )}
                        </div>
                    </div>
            }
            <Modal
                isModalOpen={isDeleteModalOpen}
                onSubmit={() => null}
                OnCancel={() => setIsDeleteModalOpen(false)}
                closable={false}
                footer={false}
            >
                <div className="flex flex-col items-center px-2 py-3 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
                        <DeleteIcon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">Delete study plan?</h3>
                    <p className='mt-1 text-sm text-slate-500'>{`"${infoData?.topic || 'This study plan'}" will be permanently deleted. This action cannot be undone.`}</p>
                    <div className="mt-6 flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                        <Button
                            className='btn-secondary h-10 px-5'
                            onClick={() => setIsDeleteModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            className='btn-danger h-10 px-5'
                            onClick={() => {
                                setIsDeleteModalOpen(false);
                                dispatch(deleteStudyPlan(infoData._id, navigate));
                            }}
                        >
                            Delete
                        </Button>
                    </div>
                </div>
            </Modal>
        </div >
    )
}
export default PlannerInfoPage
