import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux"
import dayjs from 'dayjs';
import weekday from "dayjs/plugin/weekday";
import updateLocale from "dayjs/plugin/updateLocale";
import customParseFormat from "dayjs/plugin/customParseFormat";

import { AppDispatch, deleteStudyPlan, getStudyPlanInfo, getStudyPlanList, RootState } from "../../store";
import { DataListType } from "../../types";
import { PlanListItem, SORT_OPTIONS, SortKey, sortPlans, STATUS_META, StatusKey, statusKey } from "../../utilities/planUtils";

import CardLoader from "../../skeletonLoaders/CardLoader";
import Modal from "../baseComponents/Modal";
import Button from "../baseComponents/Button";
import PlanCard from "../groupComponents/PlanCard";
import PlanRow from "../groupComponents/PlanRow";
import { AddEventIcon, CalendarIcon, DeleteIcon } from "../../icons";

dayjs.extend(customParseFormat);
dayjs.extend(weekday);
dayjs.extend(updateLocale);

type FilterKey = 'all' | StatusKey;
type ViewKey = 'grid' | 'list';

const FILTERS: { key: FilterKey, label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'ongoing', label: STATUS_META.ongoing.label },
    { key: 'pending', label: STATUS_META.pending.label },
    { key: 'overdue', label: STATUS_META.overdue.label },
    { key: 'complete', label: STATUS_META.complete.label },
];

const VIEWS: { key: ViewKey, label: string, path: string }[] = [
    { key: 'grid', label: 'Card view', path: 'M4.25 2A2.25 2.25 0 0 0 2 4.25v2.5A2.25 2.25 0 0 0 4.25 9h2.5A2.25 2.25 0 0 0 9 6.75v-2.5A2.25 2.25 0 0 0 6.75 2h-2.5Zm0 9A2.25 2.25 0 0 0 2 13.25v2.5A2.25 2.25 0 0 0 4.25 18h2.5A2.25 2.25 0 0 0 9 15.75v-2.5A2.25 2.25 0 0 0 6.75 11h-2.5Zm9-9A2.25 2.25 0 0 0 11 4.25v2.5A2.25 2.25 0 0 0 13.25 9h2.5A2.25 2.25 0 0 0 18 6.75v-2.5A2.25 2.25 0 0 0 15.75 2h-2.5Zm0 9A2.25 2.25 0 0 0 11 13.25v2.5A2.25 2.25 0 0 0 13.25 18h2.5A2.25 2.25 0 0 0 18 15.75v-2.5A2.25 2.25 0 0 0 15.75 11h-2.5Z' },
    { key: 'list', label: 'List view', path: 'M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75Zm0 10.5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75ZM2 10a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 10Z' },
];

const VIEW_STORAGE_KEY = 'myPlansView';
const readView = (): ViewKey => {
    try {
        return localStorage.getItem(VIEW_STORAGE_KEY) === 'list' ? 'list' : 'grid';
    } catch {
        return 'grid';
    }
};

type EmptyStateProps = { title: string, text: string, action?: JSX.Element };
const EmptyState = ({ title, text, action }: EmptyStateProps) => (
    <div className="surface mx-auto mt-4 flex max-w-lg flex-col items-center px-6 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600" aria-hidden="true">
            <CalendarIcon className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-lg font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{text}</p>
        {action && <div className="mt-6">{action}</div>}
    </div>
);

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
    const [filter, setFilter] = useState<FilterKey>('all');
    const [query, setQuery] = useState('');
    const [sort, setSort] = useState<SortKey>('attention');
    const [view, setView] = useState<ViewKey>(readView);

    useEffect(() => {
        if (userInfo?.id) dispatch(getStudyPlanList(userInfo.id));
    }, [dispatch, userInfo?.id])
    useEffect(() => {
        setDataList(studyPlanList);
    }, [studyPlanList])

    const changeView = (next: ViewKey) => {
        setView(next);
        try { localStorage.setItem(VIEW_STORAGE_KEY, next); } catch { /* storage unavailable */ }
    };

    const plans: PlanListItem[] = useMemo(() => (Array.isArray(dataList) ? dataList : []), [dataList]);
    const counts = useMemo(() => {
        const c: Record<FilterKey, number> = { all: plans.length, ongoing: 0, pending: 0, overdue: 0, complete: 0 };
        plans.forEach((p) => { c[statusKey(p.studyPlanStatus)] += 1; });
        return c;
    }, [plans]);
    const visiblePlans = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filtered = plans.filter((p) =>
            (filter === 'all' || statusKey(p.studyPlanStatus) === filter) &&
            (!q || (p.topic || '').toLowerCase().includes(q)));
        return sortPlans(filtered, sort);
    }, [plans, filter, query, sort]);

    const openPlan = (id: string) => dispatch(getStudyPlanInfo(id, navigate));
    const askDelete = (plan: PlanListItem) => {
        setIsModalOpen(true);
        setDeleteTopic({ topic: plan.topic, id: plan._id });
    };
    const hasPlans = plans.length > 0;

    return (
        <div className="page-container py-10 sm:py-12">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">My plans</h1>
                    <p className="mt-1 text-sm text-slate-500">
                        {
                            hasPlans ?
                                `${plans.length} study plan${plans.length === 1 ? '' : 's'}${counts.overdue ? ` · ${counts.overdue} need${counts.overdue === 1 ? 's' : ''} attention` : ''}` :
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

            {/* Toolbar: filter, search, sort, view */}
            {
                !isStudyPlanListLoading && hasPlans &&
                <div className="mb-6 space-y-3">
                    <div>
                        <div role="group" aria-label="Filter plans by status" className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm md:inline-flex md:flex-nowrap">
                            {
                                FILTERS.map((f) => {
                                    const active = filter === f.key;
                                    return (
                                        <button
                                            key={f.key}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setFilter(f.key)}
                                            className={`flex min-h-11 flex-auto items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium md:min-h-9 md:flex-none transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 ${active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                                        >
                                            {f.label}
                                            <span className={`rounded-md px-1.5 text-xs tabular-nums ${active ? 'bg-white/20 text-white' : f.key === 'overdue' && counts.overdue ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'}`}>
                                                {counts[f.key]}
                                            </span>
                                        </button>
                                    )
                                })
                            }
                        </div>
                    </div>
                    <div className="grid grid-cols-[1fr_auto] gap-3 sm:flex sm:items-center">
                        <div className="relative min-w-0 flex-1">
                            <label htmlFor="plan-search" className="sr-only">Search plans by topic</label>
                            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400">
                                <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" />
                            </svg>
                            <input
                                id="plan-search"
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search by topic"
                                className="form-input h-11 pl-10 sm:h-10"
                            />
                        </div>
                        <div className="contents sm:flex sm:items-center sm:gap-3">
                            <label htmlFor="plan-sort" className="sr-only">Sort plans</label>
                            <select
                                id="plan-sort"
                                value={sort}
                                onChange={(e) => setSort(e.target.value as SortKey)}
                                className="form-input order-last col-span-2 h-11 w-full cursor-pointer pr-8 sm:order-none sm:h-10 sm:w-52"
                            >
                                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>Sort: {o.label}</option>)}
                            </select>
                            <div role="group" aria-label="Layout" className="col-start-2 row-start-1 flex flex-none rounded-[10px] border border-slate-300 bg-white p-0.5">
                                {
                                    VIEWS.map((v) => (
                                        <button
                                            key={v.key}
                                            type="button"
                                            aria-pressed={view === v.key}
                                            aria-label={v.label}
                                            title={v.label}
                                            onClick={() => changeView(v.key)}
                                            className={`flex h-10 w-10 items-center justify-center rounded-lg transition sm:h-8 sm:w-9 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 ${view === v.key ? 'bg-slate-900 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                                        >
                                            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4"><path fillRule="evenodd" d={v.path} clipRule="evenodd" /></svg>
                                        </button>
                                    ))
                                }
                            </div>
                        </div>
                    </div>
                    <p className="sr-only" aria-live="polite">{`Showing ${visiblePlans.length} of ${plans.length} plans`}</p>
                </div>
            }

            {
                isStudyPlanListLoading ?
                    <CardLoader />
                    :
                    <>
                        {
                            hasPlans ?
                                visiblePlans.length > 0 ?
                                    view === 'grid' ?
                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                            {
                                                visiblePlans.map((plan) => (
                                                    <PlanCard
                                                        key={plan._id}
                                                        plan={plan}
                                                        onOpen={() => openPlan(plan._id)}
                                                        onDelete={() => askDelete(plan)}
                                                    />
                                                ))
                                            }
                                        </div> :
                                        <ul className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
                                            {
                                                visiblePlans.map((plan) => (
                                                    <PlanRow
                                                        key={plan._id}
                                                        plan={plan}
                                                        onOpen={() => openPlan(plan._id)}
                                                        onDelete={() => askDelete(plan)}
                                                    />
                                                ))
                                            }
                                        </ul>
                                    :
                                    <EmptyState
                                        title="No plans match"
                                        text={query ? `Nothing found for "${query}". Try another topic or filter.` : 'No plans with this status yet.'}
                                        action={
                                            <Button className='btn-secondary h-10 px-5' onClick={() => { setFilter('all'); setQuery(''); }}>
                                                Clear filters
                                            </Button>
                                        }
                                    />
                                : userInfo?.id ?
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
                                if (deleteTopic?.id) dispatch(deleteStudyPlan(deleteTopic.id));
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
