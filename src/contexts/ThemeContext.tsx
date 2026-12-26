"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { resolveTheme, type Theme } from "@/lib/theme";

export type { Theme } from "@/lib/theme";
export const THEMES: Theme[] = ['light', 'dark'];
export const THEME_STORAGE_KEY = 'theme';

interface ThemeContextValue {
    theme: Theme;
    resolved: Theme;
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function applyTheme(theme: Theme) {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.classList.remove('theme-sunlight');
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch { /* Keep working without storage. */ }
}

// Reuse migration before first paint, including when storage is blocked.
export const THEME_INIT_SCRIPT = `(()=>{let s=null;try{s=localStorage.getItem('${THEME_STORAGE_KEY}')}catch{}const t=(${resolveTheme.toString()})(s,matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',t==='dark');document.documentElement.classList.remove('theme-sunlight');try{localStorage.setItem('${THEME_STORAGE_KEY}',t)}catch{}})()`;

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>('light');

    useEffect(() => {
        let stored: string | null = null;
        try { stored = localStorage.getItem(THEME_STORAGE_KEY); } catch { /* Use light. */ }
        const next = resolveTheme(stored, window.matchMedia('(prefers-color-scheme: dark)').matches);
        setThemeState(next);
        applyTheme(next);
    }, []);

    const setTheme = useCallback((next: Theme) => {
        setThemeState(next);
        applyTheme(next);
    }, []);

    return <ThemeContext.Provider value={{ theme, resolved: theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
    return ctx;
}
