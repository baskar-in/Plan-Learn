type Preset = { label: string; hint?: string; active?: boolean; disabled?: boolean; onClick: () => void };

// Small one-tap shortcuts shown under a field (e.g. "1 week", "Evening 7–9 PM").
const PresetChips = ({ label, presets }: { label: string; presets: Preset[] }) => (
    <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
        {presets.map((p) => (
            <button
                key={p.label}
                type="button"
                onClick={p.onClick}
                disabled={p.disabled}
                aria-pressed={p.active}
                className={`inline-flex min-h-10 items-center gap-1 rounded-full border px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-8 ${p.active ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:text-slate-900'}`}
            >
                {p.label}
                {p.hint && <span className={p.active ? 'text-brand-600' : 'text-slate-400'}>{p.hint}</span>}
            </button>
        ))}
    </div>
);

export default PresetChips;
