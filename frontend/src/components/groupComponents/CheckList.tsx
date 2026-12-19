type CheckListProps = {
    items?: string[];
}

// A tidy bulleted list with check marks, used for objectives, assessment and guidance.
const CheckList = ({ items }: CheckListProps) => {
    if (!Array.isArray(items) || items.length === 0) return null;
    return (
        <ul className="grid gap-2.5">
            {
                items.map((item, index) => (
                    <li key={index} className="flex gap-3 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                        <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-brand-50 text-brand-600" aria-hidden="true">
                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                                <path fillRule="evenodd" d="M16.704 5.29a1 1 0 0 1 .006 1.414l-7.5 7.57a1 1 0 0 1-1.42 0L3.29 9.74a1 1 0 1 1 1.42-1.408l3.79 3.82 6.79-6.856a1 1 0 0 1 1.414-.006Z" clipRule="evenodd" />
                            </svg>
                        </span>
                        <span>{item}</span>
                    </li>
                ))
            }
        </ul>
    )
}

export default CheckList
