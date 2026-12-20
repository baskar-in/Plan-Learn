type FieldErrorProps = {
    id: string;
    message?: string;
}

// Message shown under a form field. The id is referenced by the field's aria-describedby.
const FieldError = ({ id, message }: FieldErrorProps) => (
    <p id={id} className="mt-1.5 min-h-[1.25rem] text-xs font-medium text-red-600" role={message ? 'alert' : undefined}>
        {message ? (
            <span className="inline-flex items-start gap-1">
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="mt-px h-3.5 w-3.5 flex-none">
                    <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                </svg>
                {message}
            </span>
        ) : null}
    </p>
);

export default FieldError;
