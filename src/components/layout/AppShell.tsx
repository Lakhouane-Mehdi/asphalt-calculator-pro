"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import MobileNavigation from "./MobileNavigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

const SIDEBAR_KEY = 'sidebar-collapsed';

interface SidebarContextValue {
    collapsed: boolean;
    toggle: () => void;
}

const SidebarContext = createContext<SidebarContextValue>({ collapsed: false, toggle: () => { } });

export const useSidebar = () => useContext(SidebarContext);

interface AppShellProps {
    children: ReactNode;
}

/** Sidebar + header + main on desktop; header + bottom navigation on phones. */
export default function AppShell({ children }: AppShellProps) {
    const { t } = useLanguage();
    const [collapsed, setCollapsed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        try {
            setCollapsed(localStorage.getItem(SIDEBAR_KEY) === '1');
        } catch {
            // no storage
        }
    }, []);

    const toggle = useCallback(() => {
        setCollapsed((v) => {
            try {
                localStorage.setItem(SIDEBAR_KEY, v ? '0' : '1');
            } catch {
                // no storage
            }
            return !v;
        });
    }, []);

    return (
        <SidebarContext.Provider value={{ collapsed, toggle }}>
            <a
                href="#main"
                className="focus-ring sr-only rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70]"
            >
                {t('nav.skipToContent')}
            </a>

            <Sidebar />

            <div
                className={cn(
                    "flex min-h-screen flex-col transition-[padding] duration-200",
                    collapsed ? "lg:pl-16" : "lg:pl-60"
                )}
            >
                <Header onOpenMenu={() => setMenuOpen(true)} />
                <main id="main" tabIndex={-1} className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] outline-none lg:pb-8">
                    {children}
                </main>
            </div>

            <MobileNavigation open={menuOpen} onOpenChange={setMenuOpen} />
        </SidebarContext.Provider>
    );
}
