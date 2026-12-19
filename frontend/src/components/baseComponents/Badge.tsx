type BadgeProps = {
    children: string;
    className?: string;
}

const statusStyles = (status: string) => {
    switch (status.toLowerCase()) {
        case "complete":
            return { wrap: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500" };
        case "on going":
            return { wrap: "bg-blue-50 text-blue-700 ring-blue-600/20", dot: "bg-blue-500" };
        case "overdue":
            return { wrap: "bg-red-50 text-red-700 ring-red-600/20", dot: "bg-red-500" };
        default:
            return { wrap: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500" };
    }
}

const Badge = ({
    children,
    className = '',
}: BadgeProps) => {
    const styles = statusStyles(children || '');
    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles.wrap} ${className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
            {children}
        </span>
    )
}

export default Badge
