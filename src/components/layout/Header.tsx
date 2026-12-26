"use client";

import { usePathname } from "next/navigation";
import { Menu, Sun, Moon } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme, THEMES, type Theme } from "@/contexts/ThemeContext";
import { Dropdown } from "@/components/ui/Dropdown";
import { NAV_ITEMS, isActivePath } from "@/lib/nav";
import { cn } from "@/lib/utils";
import Brand from "./Brand";

interface HeaderProps {
    onOpenMenu: () => void;
}

const THEME_ICONS: Record<Theme, typeof Sun> = { light: Sun, dark: Moon };
const THEME_LABEL_KEYS: Record<Theme, string> = {
    light: 'settings.themeLight',
    dark: 'settings.themeDark',
};

export default function Header({ onOpenMenu }: HeaderProps) {
    const { t, language, setLanguage } = useLanguage();
    const { theme, setTheme } = useTheme();
    const pathname = usePathname();

    const current = NAV_ITEMS.find((item) => isActivePath(pathname, item.href));
    const ThemeIcon = THEME_ICONS[theme];

    return (
        <header className="sticky top-0 z-20 border-b border-border bg-background">
            <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={onOpenMenu}
                        aria-label={t('nav.menu')}
                        className="focus-ring -ml-2 flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground lg:hidden"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                    <div className="lg:hidden"><Brand /></div>
                    {current && (
                        <span className="hidden text-sm text-muted-foreground lg:inline">{t(current.labelKey)}</span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <div role="radiogroup" aria-label={t('language')} className="flex rounded-lg border border-border p-0.5 text-xs font-semibold">
                        {(['de', 'en'] as const).map((code) => (
                            <button
                                key={code}
                                type="button"
                                role="radio"
                                aria-checked={language === code}
                                onClick={() => setLanguage(code)}
                                className={cn(
                                    "focus-ring h-11 rounded-md px-2.5 uppercase transition-colors duration-150",
                                    language === code ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                {code}
                            </button>
                        ))}
                    </div>

                    <Dropdown
                        align="end"
                        heading={t('settings.appearance')}
                        items={THEMES.map((value) => ({
                            id: value,
                            label: t(THEME_LABEL_KEYS[value]),
                            icon: THEME_ICONS[value],
                            selected: theme === value,
                            onSelect: () => setTheme(value),
                        }))}
                        trigger={(props) => (
                            <button
                                type="button"
                                {...props}
                                aria-label={t('settings.appearance')}
                                title={t('settings.appearance')}
                                className="focus-ring flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground"
                            >
                                <ThemeIcon className="h-4 w-4" />
                            </button>
                        )}
                    />
                </div>
            </div>
        </header>
    );
}
