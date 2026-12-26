"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClass } from "./Input";

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    hint?: string;
    className?: string;
}

export function Select({ label, hint, className, id, children, ...props }: SelectProps) {
    const autoId = useId();
    const selectId = id ?? autoId;

    return (
        <div className={cn("space-y-1.5", className)}>
            <label htmlFor={selectId} className="block text-sm font-medium">
                {label}
            </label>
            <div className="relative">
                <select id={selectId} className={cn(inputClass, "appearance-none pr-10")} {...props}>
                    {children}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
        </div>
    );
}
