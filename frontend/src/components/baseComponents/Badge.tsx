import { STATUS_META, statusKey } from "../../utilities/planUtils";

type BadgeProps = {
    children: string;
    className?: string;
}

const statusStyles = {
    complete: { wrap: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500" },
    ongoing: { wrap: "bg-blue-50 text-blue-700 ring-blue-600/20", dot: "bg-blue-500" },
    overdue: { wrap: "bg-red-50 text-red-700 ring-red-600/20", dot: "bg-red-500" },
    pending: { wrap: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500" },
};

// Shows a plan's status. API values ("On Going", "Pending", ...) are shown with friendlier labels.
const Badge = ({
    children,
    className = '',
}: BadgeProps) => {
    if (!children) return null;
    const key = statusKey(children);
    const styles = statusStyles[key];
    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles.wrap} ${className}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden="true" />
            {STATUS_META[key].label}
        </span>
    )
}

export default Badge
