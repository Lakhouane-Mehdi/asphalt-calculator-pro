"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { NAV_ITEMS, MOBILE_NAV_ITEMS, isActivePath } from "@/lib/nav";
import { cn } from "@/lib/utils";
import Brand from "./Brand";

interface MobileNavigationProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

/** Bottom bar with the four main destinations plus a drawer holding everything. */
export default function MobileNavigation({ open, onOpenChange }: MobileNavigationProps) {
    const { t } = useLanguage();
    const pathname = usePathname();
    const drawerRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = drawerRef.current;
        if (!dialog) return;
        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    // Navigating closes the drawer
    useEffect(() => { onOpenChange(false); }, [pathname, onOpenChange]);

    const inDrawerOnly = NAV_ITEMS.some((item) => !MOBILE_NAV_ITEMS.includes(item) && isActivePath(pathname, item.href));

    return (
        <>
            <nav
                aria-label={t('nav.menu')}
                className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
                <ul className="grid grid-cols-5">
                    {MOBILE_NAV_ITEMS.map((item) => {
                        const active = isActivePath(pathname, item.href);
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-150",
                                        "focus-visible:outline-none focus-visible:bg-accent",
                                        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <item.icon className="h-5 w-5" aria-hidden />
                                    {t(item.labelKey)}
                                </Link>
                            </li>
                        );
                    })}
                    <li>
                        <button
                            type="button"
                            onClick={() => onOpenChange(true)}
                            aria-haspopup="dialog"
                            aria-expanded={open}
                            className={cn(
                                "flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors duration-150",
                                "focus-visible:outline-none focus-visible:bg-accent",
                                inDrawerOnly ? "text-primary" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <MoreHorizontal className="h-5 w-5" aria-hidden />
                            {t('nav.more')}
                        </button>
                    </li>
                </ul>
            </nav>

            <dialog
                ref={drawerRef}
                onCancel={(e) => { e.preventDefault(); onOpenChange(false); }}
                onClick={(e) => { if (e.target === drawerRef.current) onOpenChange(false); }}
                aria-label={t('nav.menu')}
                className="m-0 h-full max-h-full w-72 max-w-[85vw] bg-card p-0 text-card-foreground open:animate-in open:slide-in-from-left open:duration-200 lg:hidden"
            >
                <div className="flex h-full flex-col">
                    <div className="flex h-14 items-center justify-between border-b border-border px-4">
                        <Brand />
                        <button
                            type="button"
                            onClick={() => onOpenChange(false)}
                            aria-label={t('nav.closeMenu')}
                            className="focus-ring -mr-2 flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <nav className="flex-1 overflow-y-auto p-2">
                        <ul className="space-y-0.5">
                            {NAV_ITEMS.map((item) => {
                                const active = isActivePath(pathname, item.href);
                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            aria-current={active ? 'page' : undefined}
                                            className={cn(
                                                "focus-ring flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors duration-150",
                                                active ? "bg-accent text-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                                            )}
                                        >
                                            <item.icon className={cn("h-[18px] w-[18px]", active && "text-primary")} aria-hidden />
                                            {t(item.labelKey)}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                    <div className="space-y-1 border-t border-border p-4 text-xs text-muted-foreground">
                        <p>{t('madeBy')}</p>
                        <p className="flex gap-3">
                            <Link href="/legal/impressum" className="hover:text-foreground hover:underline">{t('footer.impressum')}</Link>
                            <Link href="/legal/privacy" className="hover:text-foreground hover:underline">{t('footer.privacy')}</Link>
                        </p>
                    </div>
                </div>
            </dialog>
        </>
    );
}
