"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
    value: T;
    label: ReactNode;
    description?: string;
}

interface SegmentedProps<T extends string> {
    value: T;
    options: SegmentedOption<T>[];
    onChange: (value: T) => void;
    label?: string;
    size?: "sm" | "md";
    className?: string;
}

export function Segmented<T extends string>({
    value,
    options,
    onChange,
    label,
    size = "md",
    className,
}: SegmentedProps<T>) {
    return (
        <div
            role="radiogroup"
            aria-label={label}
            className={cn("inline-flex w-full rounded-lg border border-border bg-muted p-0.5", className)}
        >
            {options.map((option) => {
                const active = option.value === value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            "flex flex-1 flex-col items-center justify-center rounded-md px-3 font-medium transition-colors duration-150",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            size === "sm" ? "min-h-11 text-xs" : "min-h-11 py-1.5 text-sm",
                            active ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                        )}
                    >
                        <span className="flex items-center gap-1.5">{option.label}</span>
                        {option.description && (
                            <span className="text-[11px] font-normal text-muted-foreground">{option.description}</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
