const AILoader = () => {
    return (
        <div
            className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            role="status"
            aria-live="polite"
        >
            <div className="w-full max-w-sm animate-fade-up rounded-2xl bg-white p-8 text-center shadow-lift">
                <div className="relative mx-auto mb-5 h-24 w-24">
                    <div className="absolute inset-0 rounded-full border-4 border-brand-100" />
                    <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand-600" />
                    <img src="/ai-assistant.png" alt="" className="absolute inset-3 h-[72px] w-[72px] object-contain" />
                </div>
                <p className="text-lg font-semibold text-slate-900">Generating your study plan…</p>
                <p className="mt-1 text-sm text-slate-500">Gemini is building a schedule around your topic, level and time. This usually takes a few seconds.</p>
            </div>
        </div>
    )
}

export default AILoader
