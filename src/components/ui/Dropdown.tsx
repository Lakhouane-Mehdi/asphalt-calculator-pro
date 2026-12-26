"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Check, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownItem {
    id: string;
    label: ReactNode;
    description?: string;
    icon?: LucideIcon;
    href?: string;
    onSelect?: () => void;
    selected?: boolean;
    destructive?: boolean;
    disabled?: boolean;
}

interface DropdownProps {
    /** Render prop for the trigger; receives the props that wire it to the menu. */
    trigger: (props: { onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "menu"; "aria-controls": string; id: string }) => ReactNode;
    items: DropdownItem[];
    align?: "start" | "end";
    /** Optional text above the items, e.g. a group label. */
    heading?: string;
    emptyLabel?: string;
    className?: string;
}

/** Accessible menu: Escape and outside click close it, arrow keys move focus. */
export function Dropdown({ trigger, items, align = "start", heading, emptyLabel, className }: DropdownProps) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const triggerId = `${menuId}-trigger`;

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setOpen(false);
                document.getElementById(triggerId)?.focus();
                return;
            }
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
            const focusable = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? []);
            if (focusable.length === 0) return;
            e.preventDefault();
            const index = focusable.indexOf(document.activeElement as HTMLElement);
            const next = e.key === 'ArrowDown'
                ? focusable[(index + 1) % focusable.length]
                : focusable[(index - 1 + focusable.length) % focusable.length];
            next.focus();
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        // Move focus into the menu once it is rendered
        const frame = requestAnimationFrame(() => menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus());
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
            cancelAnimationFrame(frame);
        };
    }, [open, triggerId]);

    const itemClass = (item: DropdownItem) => cn(
        "flex min-h-11 w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm transition-colors duration-150",
        "focus-visible:outline-none focus-visible:bg-accent hover:bg-accent",
        item.destructive ? "text-destructive" : "text-foreground",
        item.disabled && "pointer-events-none opacity-50"
    );

    const renderItem = (item: DropdownItem) => {
        const content = (
            <>
                {item.icon && <item.icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />}
                <span className="min-w-0 flex-1">
                    <span className="block truncate">{item.label}</span>
                    {item.description && <span className="block truncate text-xs text-muted-foreground">{item.description}</span>}
                </span>
                {item.selected && <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden />}
            </>
        );
        // Items that carry a selection state are radio items, so aria-checked is valid on them
        const isRadio = item.selected !== undefined;
        const common = {
            role: isRadio ? ("menuitemradio" as const) : ("menuitem" as const),
            "aria-disabled": item.disabled || undefined,
            "aria-checked": isRadio ? item.selected : undefined,
            className: itemClass(item),
            tabIndex: -1,
        };
        if (item.href) {
            return (
                <Link key={item.id} href={item.href} {...common} onClick={() => setOpen(false)}>
                    {content}
                </Link>
            );
        }
        return (
            <button key={item.id} type="button" {...common} onClick={() => { setOpen(false); item.onSelect?.(); }}>
                {content}
            </button>
        );
    };

    return (
        <div ref={rootRef} className={cn("relative inline-block", className)}>
            {trigger({
                onClick: () => setOpen((v) => !v),
                "aria-expanded": open,
                "aria-haspopup": "menu",
                "aria-controls": menuId,
                id: triggerId,
            })}
            {open && (
                <div
                    ref={menuRef}
                    id={menuId}
                    role="menu"
                    aria-labelledby={triggerId}
                    className={cn(
                        "absolute z-50 mt-1 min-w-[14rem] max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg",
                        "animate-in fade-in-0 zoom-in-95 duration-150",
                        align === "end" ? "right-0" : "left-0"
                    )}
                >
                    {heading && <p className="px-2.5 pb-1 pt-1.5 text-xs font-medium text-muted-foreground">{heading}</p>}
                    {items.length === 0 && emptyLabel && (
                        <p className="px-2.5 py-2 text-sm text-muted-foreground">{emptyLabel}</p>
                    )}
                    {items.map(renderItem)}
                </div>
            )}
        </div>
    );
}
