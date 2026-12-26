import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandProps {
    className?: string;
}

/** Wordmark with the brand tile. Links home. */
export default function Brand({ className }: BrandProps) {
    return (
        <Link href="/" className={cn("focus-ring flex items-center gap-2.5 rounded-md", className)}>
            <span
                aria-hidden
                className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-[11px] font-bold tracking-tight text-primary-foreground"
            >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
                    <path d="M4 20V11a7 7 0 0 1 7-7h9v9a7 7 0 0 1-7 7H4Z" fill="currentColor" />
                    <path d="m7 17 10-10" stroke="hsl(var(--primary))" strokeWidth="2" />
                </svg>
            </span>
            <span className="text-sm font-semibold tracking-tight">Smart Field</span>
        </Link>
    );
}
