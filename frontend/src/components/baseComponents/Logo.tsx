type LogoProps = {
    onClick?: () => void;
    className?: string;
    inverted?: boolean;
}

const Logo = ({ onClick, className = '', inverted = false }: LogoProps) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`group -mx-1 inline-flex min-h-10 items-center gap-2.5 rounded-lg px-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100 ${className}`}
            aria-label="Plan & Learn home"
        >
            <img src="/logo.svg" alt="" className="h-8 w-8 transition-transform group-hover:-rotate-6" />
            <span className={`text-base font-bold tracking-tight sm:text-lg ${inverted ? 'text-white' : 'text-slate-900'}`}>
                Plan <span className={inverted ? 'text-brand-200' : 'text-brand-600'}>&</span> Learn
            </span>
        </button>
    )
}

export default Logo
