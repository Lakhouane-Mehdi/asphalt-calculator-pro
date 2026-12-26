import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLElement> {
    children: ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
    return (
        <section
            className={cn("rounded-lg border border-border bg-card text-card-foreground", className)}
            {...props}
        >
            {children}
        </section>
    );
}

interface CardHeaderProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
}

export function CardHeader({ title, description, actions, className }: CardHeaderProps) {
    return (
        <header className={cn("flex items-start justify-between gap-4 border-b border-border px-4 py-4 sm:px-6", className)}>
            <div className="min-w-0">
                <h2 className="text-base font-semibold leading-tight">{title}</h2>
                {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
    );
}

export function CardContent({ className, children, ...props }: CardProps) {
    return (
        <div className={cn("p-4 sm:p-6", className)} {...props}>
            {children}
        </div>
    );
}

interface SectionProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    id?: string;
    step?: string;
}

/** A titled block inside a form column. */
export function Section({ title, description, actions, children, className, id, step }: SectionProps) {
    return (
        <section id={id} aria-label={title} className={cn("space-y-4", className)}>
            <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
                <div className="flex min-w-0 items-start gap-3">
                    {step && (
                        <span className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-bold text-primary-foreground" aria-hidden>
                            {step}
                        </span>
                    )}
                    <div>
                    <h3 className="text-sm font-semibold leading-7">{title}</h3>
                    {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
                    </div>
                </div>
                {actions}
            </div>
            {children}
        </section>
    );
}
