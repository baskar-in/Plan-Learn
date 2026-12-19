type SafeLinkProps = {
    url: string,
    children: React.ReactNode
}

const SafeLink = ({ url, children }: SafeLinkProps) => {
    const isValidUrl = (url: string) => {
        try {
            new URL(url);
            return true;
        } catch (error) {
            return false;
        }
    };
    return isValidUrl(url) ? (
        <a
            className="group/link inline-flex items-start gap-1.5 text-base font-semibold text-slate-900 transition after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-brand-700 focus-visible:outline-none"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
        >
            <span>{children}</span>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="mt-1 h-4 w-4 flex-none text-slate-400 transition group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 group-hover/link:text-brand-600">
                <path d="M11 3a1 1 0 1 0 0 2h2.586l-6.293 6.293a1 1 0 1 0 1.414 1.414L15 6.414V9a1 1 0 1 0 2 0V4a1 1 0 0 0-1-1h-5Z" />
                <path d="M5 5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-3a1 1 0 1 0-2 0v3H5V7h3a1 1 0 0 0 0-2H5Z" />
            </svg>
        </a>
    ) : (
        <span className='text-base font-semibold text-slate-900'>{children}</span>
    );
};

export default SafeLink
