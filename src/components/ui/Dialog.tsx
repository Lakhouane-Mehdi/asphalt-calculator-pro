"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

interface DialogProps {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    children?: ReactNode;
    footer?: ReactNode;
    closeLabel?: string;
    className?: string;
}

/**
 * Modal built on the native <dialog> element: focus trapping, Escape and the
 * backdrop come from the browser, so the wrapper only syncs open state.
 */
export function Dialog({ open, onClose, title, description, children, footer, closeLabel = "Close", className }: DialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const id = useId();
    const titleId = `${id}-title`;
    const descriptionId = `${id}-description`;

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            onCancel={(e) => { e.preventDefault(); onClose(); }}
            onClick={(e) => { if (e.target === ref.current) onClose(); }}
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            className={cn(
                "w-[calc(100%-2rem)] max-w-md rounded-lg border border-border bg-card p-0 text-card-foreground shadow-xl",
                "backdrop:bg-transparent open:animate-in open:fade-in-0 open:zoom-in-95 open:duration-150",
                className
            )}
        >
            <div className="p-6">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <h2 id={titleId} className="text-base font-semibold">{title}</h2>
                        {description && <p id={descriptionId} className="mt-1 text-sm text-muted-foreground">{description}</p>}
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} aria-label={closeLabel} className="-mr-2 -mt-2">
                        <X className="h-4 w-4" />
                    </Button>
                </div>
                {children && <div className="mt-4">{children}</div>}
                {footer && <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{footer}</div>}
            </div>
        </dialog>
    );
}

interface ConfirmDialogProps {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    description?: string;
    confirmLabel: string;
    cancelLabel: string;
    destructive?: boolean;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, cancelLabel, destructive }: ConfirmDialogProps) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            title={title}
            description={description}
            closeLabel={cancelLabel}
            footer={
                <>
                    <Button variant="outline" onClick={onClose}>{cancelLabel}</Button>
                    <Button
                        variant={destructive ? "outline" : "primary"}
                        className={destructive ? "border-destructive text-destructive hover:bg-destructive/10" : undefined}
                        onClick={() => { onConfirm(); onClose(); }}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        />
    );
}
