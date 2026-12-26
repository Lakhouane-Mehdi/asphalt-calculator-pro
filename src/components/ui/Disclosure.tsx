"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/** Mount on first expansion so canvases receive a visible size; retain state on close. */
export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
    const [visited, setVisited] = useState(false);
    return (
        <details className="group border-t border-border" onToggle={event => {
            if (event.currentTarget.open) setVisited(true);
        }}>
            <summary className="focus-ring flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
                {title}
                <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-180" />
            </summary>
            {visited && <div className="pb-4">{children}</div>}
        </details>
    );
}
