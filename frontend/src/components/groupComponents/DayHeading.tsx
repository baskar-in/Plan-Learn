const DayHeading = ({ date, index }: { date: string, index: number }) => (
    <div className="mb-3 flex items-center gap-3">
        <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-slate-900 px-2 text-xs font-bold text-white">
            {String(index + 1).padStart(2, '0')}
        </span>
        <h3 className='text-sm font-semibold text-slate-900 sm:text-base'>{date}</h3>
    </div>
)

export default DayHeading
