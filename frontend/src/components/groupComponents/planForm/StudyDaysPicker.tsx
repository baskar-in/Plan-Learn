import PresetChips from "./PresetChips";
import { ALL_DAYS, DAY_PRESETS } from "../../../utilities/planForm";

type StudyDaysPickerProps = {
    value: string[];
    onChange: (days: string[]) => void;
    available: Set<string>;   // weekdays that occur between the chosen dates
    error?: string;
}

// Seven tap-to-toggle day buttons plus quick picks. Days that don't occur in a short
// date range can't be turned on (but a day already chosen can still be turned off).
const StudyDaysPicker = ({ value, onChange, available, error }: StudyDaysPickerProps) => {
    const selected = new Set(value);
    const toggle = (day: string) => {
        const next = selected.has(day) ? value.filter((d) => d !== day) : [...value, day];
        onChange(ALL_DAYS.filter((d) => next.includes(d)));   // keep Mon→Sun order
    };
    const missing = ALL_DAYS.filter((d) => !available.has(d));
    const sameAs = (days: string[]) => days.length === value.length && days.every((d) => selected.has(d));

    return (
        <fieldset aria-describedby="schedule-help schedule-error">
            <legend className="form-label">Study days</legend>
            <div className="grid grid-cols-7 gap-1.5" role="group" aria-label="Days of the week">
                {ALL_DAYS.map((day) => {
                    const on = selected.has(day);
                    const blocked = !available.has(day) && !on;
                    return (
                        <button
                            key={day}
                            type="button"
                            data-day={day}
                            aria-pressed={on}
                            aria-label={blocked ? `${day} (not in your dates)` : day}
                            disabled={blocked}
                            onClick={() => toggle(day)}
                            className={`flex h-12 flex-col items-center justify-center rounded-[10px] border text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed ${on ? 'border-brand-600 bg-brand-600 text-white shadow-sm hover:bg-brand-700' : blocked ? 'border-dashed border-slate-200 bg-slate-50 text-slate-300' : error ? 'border-red-400 bg-white text-slate-700' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50'}`}
                        >
                            <span className="sm:hidden">{day.slice(0, 1)}</span>
                            <span className="hidden sm:inline">{day.slice(0, 3)}</span>
                        </button>
                    );
                })}
            </div>
            <PresetChips
                label="Quick picks for study days"
                presets={DAY_PRESETS.map((p) => {
                    const days = p.value.filter((d) => available.has(d));
                    return { label: p.label, active: days.length > 0 && sameAs(days), disabled: days.length === 0, onClick: () => onChange(days) };
                })}
            />
            <p id="schedule-help" className="mt-1.5 text-xs text-slate-500">
                {missing.length > 0 && missing.length < 7
                    ? `Your dates don't include ${missing.map((d) => d.slice(0, 3)).join(', ')}.`
                    : 'Tap the days you can study.'}
            </p>
        </fieldset>
    );
};

export default StudyDaysPicker;
