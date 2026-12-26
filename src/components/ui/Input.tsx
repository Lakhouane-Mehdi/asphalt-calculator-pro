"use client";

import { forwardRef, useId } from "react";
import { cn } from "@/lib/utils";

/** Shared input surface, reused by Select and ad-hoc fields. */
export const inputClass =
    "h-11 w-full rounded-lg border border-input bg-card px-3 text-base text-foreground " +
    "placeholder:text-muted-foreground/80 transition-colors duration-150 " +
    "hover:border-muted-foreground " +
    "focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30 " +
    "disabled:cursor-not-allowed disabled:opacity-60 " +
    "read-only:bg-muted read-only:hover:border-input read-only:focus:ring-0 read-only:focus:border-input";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    /** Unit shown inside the field, for example "m", "cm" or "t/m³". */
    unit?: string;
    hint?: string;
    warning?: string;
    /** Marks a value the app derives itself. Rendered read-only with a badge. */
    computed?: string;
    /** Wrapper class; the input itself is styled internally. */
    className?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { label, unit, hint, warning, computed, className, id, ...props },
    ref
) {
    const autoId = useId();
    const inputId = id ?? autoId;
    const messageId = `${inputId}-msg`;
    const message = warning ?? hint;

    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={inputId} className="flex items-center justify-between gap-2 text-sm font-medium">
                <span>{label}</span>
                {computed && (
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {computed}
                    </span>
                )}
            </label>
            <div className="relative">
                <input
                    ref={ref}
                    id={inputId}
                    readOnly={computed ? true : props.readOnly}
                    aria-readonly={computed ? true : undefined}
                    aria-describedby={message ? messageId : undefined}
                    aria-invalid={warning ? true : undefined}
                    className={cn(
                        inputClass,
                        unit && "pr-14",
                        computed && "font-medium",
                        warning && "border-warning focus:border-warning focus:ring-warning/30"
                    )}
                    {...props}
                />
                {unit && (
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                        {unit}
                    </span>
                )}
            </div>
            {message && (
                <p id={messageId} className={cn("text-xs", warning ? "text-warning" : "text-muted-foreground")}>
                    {message}
                </p>
            )}
        </div>
    );
});
