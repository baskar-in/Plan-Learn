import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux"
import dayjs from 'dayjs';
import weekday from "dayjs/plugin/weekday";
import updateLocale from "dayjs/plugin/updateLocale";
import customParseFormat from "dayjs/plugin/customParseFormat";

import { AppDispatch, deleteStudyPlan, getStudyPlanInfo, getStudyPlanList, RootState } from "../../store";
import { DataListType } from "../../types";

import Badge from "../baseComponents/Badge";
import CardLoader from "../../skeletonLoaders/CardLoader";
import Modal from "../baseComponents/Modal";
import Button from "../baseComponents/Button";
import { AddEventIcon, CalendarIcon, ClockIcon, DeleteIcon } from "../../icons";

dayjs.extend(customParseFormat);
dayjs.extend(weekday);
dayjs.extend(updateLocale);

const MyPlannerPage = () => {
    const { isStudyPlanListLoading, studyPlanList } = useSelector((state: RootState) => state?.studyPlanner);
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const [dataList, setDataList] = useState<DataListType>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [deleteTopic, setDeleteTopic] = useState({
        topic: '',
        id: ''
    });

    useEffect(() => {
        userInfo?.id && dispatch(getStudyPlanList(userInfo.id))
    }, [])
    useEffect(() => {
        setDataList(studyPlanList);
    }, [studyPlanList])
    const EmptyState = ({ title, text, action }: { title: string, text: string, action: JSX.Element }) => (
        <div className="surface mx-auto mt-4 flex max-w-lg flex-col items-center px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600" aria-hidden="true">
                <CalendarIcon className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-lg font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
            <div className="mt-6">{action}</div>
        </div>
    );

    return (
        <div className="page-container py-10 sm:py-12">
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">My plans</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {
                            Array.isArray(dataList) && dataList.length > 0 ?
                                `${dataList.length} study plan${dataList.length === 1 ? '' : 's'}` :
                                'Your saved study plans will appear here.'
                        }
                    </p>
                </div>
                {
                    userInfo?.id &&
                    <Button
                        className='btn-primary h-11 w-full px-5 sm:w-auto'
                        onClick={() => navigate('/create')}
                        icon={<AddEventIcon className="h-5 w-5" />}
                    >
                        New plan
                    </Button>
                }
            </div>
            {
                isStudyPlanListLoading ?
                    <CardLoader />
                    :
                    <>
                        {
                            dataList && Array.isArray(dataList) && dataList.length > 0 ?
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                    {
                                        dataList.map((studyPlan, index) => {
                                            const { _id, studyDuration, studyTime, studyDays, studyPlanStatus, topic, totalTimeCommitment, createdAt } = studyPlan
                                            const openPlan = () => dispatch(getStudyPlanInfo(_id, navigate));
                                            return (
                                                <div
                                                    key={index}
                                                    role="link"
                                                    tabIndex={0}
                                                    onClick={openPlan}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') openPlan();
                                                    }}
                                                    className="group relative flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-soft transition duration-200 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <Badge>{studyPlanStatus}</Badge>
                                                        <button
                                                            type="button"
                                                            className="icon-btn icon-btn-danger -mr-2 -mt-2 h-9 w-9"
                                                            aria-label={`Delete ${topic}`}
                                                            onClick={(e: React.MouseEvent) => {
                                                                e.stopPropagation();
                                                                setIsModalOpen(true);
                                                                setDeleteTopic({
                                                                    topic,
                                                                    id: _id
                                                                });
                                                            }}
                                                            onKeyDown={(e) => e.stopPropagation()}
                                                        >
                                                            <DeleteIcon className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                    <h2
                                                        className="mt-3 line-clamp-2 text-lg font-semibold leading-snug text-slate-900 transition group-hover:text-brand-700"
                                                        title={topic}
                                                    >{topic}</h2>
                                                    <div className="mt-3 space-y-1.5">
                                                        <p className="flex items-center gap-2 text-sm text-slate-600"><CalendarIcon className="h-4 w-4 flex-none text-slate-400" />{studyDuration}</p>
                                                        <p className="flex items-center gap-2 text-sm text-slate-600"><ClockIcon className="h-4 w-4 flex-none text-slate-400" />{studyTime}{totalTimeCommitment ? ` · ${totalTimeCommitment}` : ''}</p>
                                                    </div>
                                                    {
                                                        Array.isArray(studyDays) && studyDays.length > 0 &&
                                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                                            {
                                                                studyDays.length !== 7 ? studyDays.map((studyDay, index) => {
                                                                    return (
                                                                        <span key={index} className="chip">
                                                                            {studyDay}
                                                                        </span>
                                                                    )
                                                                }) :
                                                                    <span className="chip">
                                                                        All days
                                                                    </span>
                                                            }
                                                        </div>
                                                    }
                                                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                                                        <p className="text-xs text-slate-500">Created {dayjs(createdAt).format('MMM D, YYYY')}</p>
                                                        <span className="text-sm font-semibold text-brand-700 transition group-hover:translate-x-0.5">Open →</span>
                                                    </div>
                                                </div>
                                            )
                                        })
                                    }
                                </div> : userInfo?.id ?
                                    <EmptyState
                                        title="No study plans yet"
                                        text="Generate your first AI study plan and save it here to track your progress."
                                        action={
                                            <Button className='btn-primary h-11 px-5' onClick={() => navigate('/create')}>
                                                Create a plan
                                            </Button>
                                        }
                                    /> :
                                    <EmptyState
                                        title="Sign in to see your plans"
                                        text="You must be signed in to save and view study plans."
                                        action={
                                            <Button className='btn-primary h-11 px-5' onClick={() => navigate('/sign-in', { state: { from: '/my-plans' } })}>
                                                Sign in
                                            </Button>
                                        }
                                    />
                        }
                    </>
            }
            <Modal
                isModalOpen={isModalOpen}
                onSubmit={() => null}
                OnCancel={() => setIsModalOpen(!isModalOpen)}
                closable={false}
                footer={false}
            >
                <div className="flex flex-col items-center px-2 py-3 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600" aria-hidden="true">
                        <DeleteIcon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-slate-900">Delete study plan?</h3>
                    <p className='mt-1 text-sm text-slate-500'>{`"${deleteTopic.topic || 'This study plan'}" will be permanently deleted. This action cannot be undone.`}</p>
                    <div className="mt-6 flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row">
                        <Button
                            className='btn-secondary h-10 px-5'
                            onClick={() => setIsModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            className='btn-danger h-10 px-5'
                            onClick={() => {
                                deleteTopic?.id && dispatch(deleteStudyPlan(deleteTopic.id));
                                setIsModalOpen(false);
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

export default MyPlannerPage
