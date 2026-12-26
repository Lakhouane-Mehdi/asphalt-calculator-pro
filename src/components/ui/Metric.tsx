import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MetricProps {
    label: string;
    value: string | number;
    unit?: string;
    hint?: ReactNode;
    /** `primary` emphasises the headline figure; `warning` for tight margins. */
    tone?: "default" | "primary" | "warning";
    size?: "sm" | "md" | "lg" | "xl";
    /** `card` draws a bordered tile, `plain` is for use inside an existing panel. */
    variant?: "card" | "plain";
    className?: string;
}

const VALUE_SIZE = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
    xl: "text-4xl sm:text-5xl",
};

export function Metric({ label, value, unit, hint, tone = "default", size = "md", variant = "card", className }: MetricProps) {
    return (
        <div
            className={cn(
                variant === "card" && "rounded-lg border p-4",
                variant === "card" && tone === "default" && "border-border bg-card",
                variant === "card" && tone === "primary" && "border-primary/40 bg-primary/5",
                variant === "card" && tone === "warning" && "border-warning/50 bg-warning/5",
                className
            )}
        >
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p
                className={cn(
                    "tabular mt-1 flex items-baseline gap-1.5 font-semibold tracking-tight",
                    VALUE_SIZE[size],
                    tone === "primary" && "text-primary",
                    tone === "warning" && "text-warning"
                )}
            >
                {value}
                {unit && <span className="text-sm font-normal text-muted-foreground">{unit}</span>}
            </p>
            {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
        </div>
    );
}
