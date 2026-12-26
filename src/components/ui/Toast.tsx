"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/contexts/LanguageContext";

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
    id: number;
    message: string;
    tone: ToastTone;
}

interface ToastContextValue {
    toast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const DURATION_MS = 3000;

const ICONS: Record<ToastTone, typeof Check> = { success: Check, error: AlertTriangle, info: Info };

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);
    const counter = useRef(0);

    const dismiss = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const toast = useCallback((message: string, tone: ToastTone = 'success') => {
        const id = ++counter.current;
        setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    }, []);

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div
                aria-live="polite"
                aria-atomic="false"
                className="pointer-events-none fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 lg:bottom-6"
            >
                {toasts.map((item) => (
                    <ToastView key={item.id} item={item} onDismiss={() => dismiss(item.id)} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
    const { t } = useLanguage();

    useEffect(() => {
        const timer = setTimeout(onDismiss, DURATION_MS);
        return () => clearTimeout(timer);
    }, [onDismiss]);

    const Icon = ICONS[item.tone];

    return (
        <div
            role="status"
            className={cn(
                "pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-lg border border-border bg-popover px-3 py-2.5 text-sm text-popover-foreground shadow-lg",
                "animate-in fade-in-0 slide-in-from-bottom-2 duration-200"
            )}
        >
            <Icon
                className={cn(
                    "h-4 w-4 shrink-0",
                    item.tone === 'success' && "text-success",
                    item.tone === 'error' && "text-destructive",
                    item.tone === 'info' && "text-muted-foreground"
                )}
                aria-hidden
            />
            <span className="flex-1">{item.message}</span>
            <button
                type="button"
                onClick={onDismiss}
                className="focus-ring -mr-1 rounded-md p-1.5 text-muted-foreground hover:text-foreground"
                aria-label={t('close')}
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}

export function useToast(): ToastContextValue {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within a ToastProvider');
    return ctx;
}
