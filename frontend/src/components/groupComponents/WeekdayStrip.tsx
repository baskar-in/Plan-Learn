import { hasDay, WEEKDAYS } from "../../utilities/planUtils";

type WeekdayStripProps = {
    studyDays: string[];
    size?: 'sm' | 'md';
}

// Mon–Sun strip with the study days highlighted. Screen readers get the day names as text.
const WeekdayStrip = ({ studyDays = [], size = 'md' }: WeekdayStripProps) => {
    const active = WEEKDAYS.filter((d) => hasDay(studyDays, d.full)).map((d) => d.full);
    const label = active.length === 7 ? 'Studies every day'
        : active.length === 0 ? 'No study days set'
            : `Studies on ${active.join(', ')}`;
    const box = size === 'sm' ? 'h-6 w-6 text-[11px]' : 'h-7 w-7 text-xs';
    return (
        <div className="flex items-center gap-1" role="img" aria-label={label} title={label}>
            {
                WEEKDAYS.map((day) => {
                    const on = hasDay(studyDays, day.full);
                    return (
                        <span
                            key={day.full}
                            aria-hidden="true"
                            className={`flex ${box} items-center justify-center rounded-md font-semibold ${on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'}`}
                        >
                            {day.short}
                        </span>
                    )
                })
            }
        </div>
    )
}

export default WeekdayStrip
