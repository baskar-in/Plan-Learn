// Shown for a moment while a page's code is downloading (pages are loaded on demand).
const PageLoader = () => (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-live="polite">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
        <span className="sr-only">Loading…</span>
    </div>
);

export default PageLoader;
