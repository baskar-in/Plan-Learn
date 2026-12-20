import { LEVEL_CHOICES } from "../../../utilities/planForm";

type LevelPickerProps = {
    value: string;
    onChange: (value: string) => void;
    error?: string;
}

// Three selectable cards (real radio buttons, so keyboard arrows and screen readers work).
const LevelPicker = ({ value, onChange, error }: LevelPickerProps) => (
    <fieldset aria-describedby="level-error">
        <legend className="form-label">Your current level</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {LEVEL_CHOICES.map((choice, index) => {
                const checked = value === choice.value;
                return (
                    <label
                        key={choice.value}
                        className={`relative flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-[10px] sm:min-h-[64px] sm:flex-col sm:items-start sm:justify-center sm:gap-0 border bg-white px-3 py-2.5 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100 ${checked ? 'border-brand-600 bg-brand-50/60 shadow-sm' : error ? 'border-red-400' : 'border-slate-300 hover:border-slate-400'}`}
                    >
                        <input
                            type="radio"
                            name="level"
                            value={choice.value}
                            checked={checked}
                            onChange={() => onChange(choice.value)}
                            className="sr-only"
                            aria-invalid={!!error}
                        />
                        <span className="flex items-center gap-1.5">
                            <span aria-hidden="true" className="inline-flex gap-0.5">
                                {[0, 1, 2].map((i) => (
                                    <span key={i} className={`h-2.5 w-1 rounded-full ${i <= index ? (checked ? 'bg-brand-600' : 'bg-slate-400') : 'bg-slate-200'}`} />
                                ))}
                            </span>
                            <span className={`text-sm font-semibold ${checked ? 'text-brand-800' : 'text-slate-900'}`}>{choice.label}</span>
                        </span>
                        <span className="text-right text-xs leading-snug text-slate-500 sm:mt-0.5 sm:text-left">{choice.hint}</span>
                    </label>
                );
            })}
        </div>
    </fieldset>
);

export default LevelPicker;
