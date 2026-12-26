"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { NAV_GROUPS, isActivePath } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useSidebar } from "./AppShell";
import Brand from "./Brand";
import { useStore } from "@/lib/store";

export default function Sidebar() {
    const { t } = useLanguage();
    const pathname = usePathname();
    const { collapsed, toggle } = useSidebar();
    const { projectName, clientName, currentJobId, isDirty } = useStore();

    return (
        <aside
            aria-label={t('nav.menu')}
            className={cn(
                "field-sidebar fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex",
                collapsed ? "w-16" : "w-60"
            )}
        >
            <div className={cn("flex h-14 items-center border-b border-border", collapsed ? "justify-center px-2" : "justify-between px-4")}>
                {!collapsed && <Brand />}
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
                    title={collapsed ? t('nav.expand') : t('nav.collapse')}
                    className="focus-ring flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                    {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                </button>
            </div>

            {!collapsed && (
                <div className="border-b border-border px-3 py-3">
                    <p className="px-1 text-[11px] font-medium text-muted-foreground">{t('nav.currentProject')}</p>
                    <Link href="/" className="focus-ring mt-1 block rounded-lg px-2 py-2 transition-colors hover:bg-accent">
                        <p className="truncate text-sm font-medium">{projectName || t('jobs.unnamed')}</p>
                        {clientName && <p className="mt-0.5 truncate text-xs text-muted-foreground">{clientName}</p>}
                        <p className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-muted-foreground">
                            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${isDirty ? 'bg-warning' : currentJobId ? 'bg-success' : 'bg-muted-foreground/50'}`} aria-hidden />
                            {isDirty ? t('jobs.unsaved') : currentJobId ? t('jobs.savedStatus') : t('jobs.notSaved')}
                        </p>
                    </Link>
                </div>
            )}

            <nav className="flex-1 overflow-y-auto px-2 py-3">
                {NAV_GROUPS.map((group, groupIndex) => <div key={group.labelKey} className={cn(groupIndex > 0 && "mt-5")}>
                {!collapsed && <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{t(group.labelKey)}</p>}
                <ul className="space-y-0.5">
                    {group.items.map((item) => {
                        const active = isActivePath(pathname, item.href);
                        const label = t(item.labelKey);
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    aria-current={active ? 'page' : undefined}
                                    title={collapsed ? label : undefined}
                                    className={cn(
                                        "focus-ring relative flex h-11 items-center gap-3 rounded-md text-sm font-medium transition-colors duration-150",
                                        collapsed ? "justify-center px-0" : "px-3",
                                        active
                                            ? "bg-primary/10 text-foreground"
                                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                                    )}
                                >
                                    {active && <span aria-hidden className="absolute left-0 top-2 h-6 w-0.5 rounded-r bg-primary" />}
                                    <item.icon className={cn("h-[18px] w-[18px] shrink-0", active && "text-primary")} aria-hidden />
                                    {!collapsed && <span className="truncate">{label}</span>}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
                </div>)}
            </nav>

            {!collapsed && (
                <div className="space-y-1 border-t border-border p-4 text-xs text-muted-foreground">
                    <p>{t('madeBy')}</p>
                    <p className="flex gap-3">
                        <Link href="/legal/impressum" className="hover:text-foreground hover:underline">{t('footer.impressum')}</Link>
                        <Link href="/legal/privacy" className="hover:text-foreground hover:underline">{t('footer.privacy')}</Link>
                    </p>
                </div>
            )}
        </aside>
    );
}
