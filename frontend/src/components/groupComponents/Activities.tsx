import dayjs from 'dayjs';

import { activityTypeClass, classNames } from '../../utilities/commonFunction';
import DayHeading from './DayHeading';
import { PlanDay } from '../../types';

type ActivityOverviewProps = {
    activityOverview: PlanDay[]
}

const Activities = ({ activityOverview }: ActivityOverviewProps) => {
    return (
        <div className="grid gap-4">
            {
                activityOverview && activityOverview.map((day, key) => {
                    const visible = (day?.activities || []).filter((a: { type: string }) => a.type !== 'Break');
                    return (
                        <div key={key} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                            <DayHeading date={day?.date} index={key} />
                            <ul role="list" className="space-y-4">
                                {
                                    visible.map((data: { activity: string, type: string, time: string }, index: number) => {
                                        const [startTime, endTime] = data.time.split(" - ").map(time => dayjs(time, "h:mm A"));
                                        const duration = endTime?.diff(startTime, 'minute');
                                        return (
                                            <li key={index} className="relative flex gap-x-4">
                                                <div
                                                    className={classNames(
                                                        index === visible.length - 1 ? 'h-6' : '-bottom-4',
                                                        'absolute top-0 left-0 flex w-6 justify-center',
                                                    )}
                                                >
                                                    <div className="w-px bg-slate-200" />
                                                </div>
                                                <div className="relative flex size-6 flex-none items-center justify-center bg-white">
                                                    <div className="size-2 rounded-full bg-brand-500 ring-4 ring-brand-50" />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="mb-1 flex flex-wrap items-center gap-2">
                                                        <p className="text-sm font-semibold tabular-nums text-slate-900">{data.time}</p>
                                                        {!Number.isNaN(duration) && <span className="chip">{duration} min</span>}
                                                        <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${activityTypeClass(data.type)}`}>{data.type}</span>
                                                    </div>
                                                    <p className="text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                                                        {data.activity}
                                                    </p>
                                                </div>
                                            </li>
                                        )
                                    })
                                }
                            </ul>
                        </div>
                    )
                })
            }
        </div>
    )
}

export default Activities
