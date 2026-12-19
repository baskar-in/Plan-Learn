type DividerProps = {
    children: React.ReactNode | string
}

// Section heading used to separate blocks of a study plan.
const Divider = ({
    children,
}: DividerProps) => {
    return (
        <div className="mb-4 flex items-center gap-3">
            <span aria-hidden="true" className="h-5 w-1 rounded-full bg-gradient-to-b from-brand-400 to-brand-700" />
            <h2 className="text-base font-semibold text-slate-900 sm:text-lg">{children}</h2>
            <div aria-hidden="true" className="h-px flex-1 bg-slate-200" />
        </div>
    )
}

export default Divider
