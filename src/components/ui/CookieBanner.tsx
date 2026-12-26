"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageContext";
import { cn } from "@/lib/utils";

type ConsentType = {
    essential: boolean;
    analytics: boolean;
};

export default function CookieBanner() {
    const { t } = useLanguage();
    const [isVisible, setIsVisible] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [consent, setConsent] = useState<ConsentType>({ essential: true, analytics: false });

    useEffect(() => {
        try {
            if (!localStorage.getItem("cookie-consent")) setIsVisible(true);
        } catch {
            // No storage: never show a banner whose answer we cannot remember
        }
    }, []);

    useEffect(() => {
        window.dispatchEvent(new CustomEvent('consent-visibility', { detail: isVisible }));
    }, [isVisible]);

    const saveConsent = (newConsent: ConsentType) => {
        try {
            localStorage.setItem("cookie-consent", JSON.stringify(newConsent));
        } catch {
            // ignore
        }
        setConsent(newConsent);
        setIsVisible(false);

        if (newConsent.analytics) {
            fetch('/api/analytics', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ consent: newConsent, consentVersion: "1.0" }),
            }).catch((err) => console.error('Analytics failed:', err));
        }

        window.dispatchEvent(new CustomEvent("consent-updated", { detail: newConsent }));
    };

    if (!isVisible) return null;

    return (
        <div
            role="dialog"
            aria-labelledby="cookie-title"
            className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-50 p-3 sm:p-4 lg:bottom-0"
        >
            <div className="mx-auto max-w-3xl rounded-lg border border-border bg-card p-4 shadow-lg sm:p-5">
                {!showSettings ? (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex-1 text-sm">
                            <p id="cookie-title" className="font-semibold">{t('privacyTitle')}</p>
                            <p className="mt-1 text-muted-foreground">
                                {t('privacyDescription')}{' '}
                                <Link href="/legal/privacy" className="underline hover:text-foreground">{t('privacyLink')}</Link>
                            </p>
                        </div>
                        <div className="flex shrink-0 flex-wrap gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>{t('custom')}</Button>
                            <Button variant="outline" size="sm" onClick={() => saveConsent({ essential: true, analytics: false })}>{t('rejectAll')}</Button>
                            <Button size="sm" onClick={() => saveConsent({ essential: true, analytics: true })}>{t('acceptAll')}</Button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm font-semibold">{t('settingsTitle')}</p>

                        <ConsentRow
                            title={t('essentialCookies')}
                            description={t('essentialCookiesDesc')}
                            checked
                            disabled
                        />
                        <ConsentRow
                            title={t('analyticsCookies')}
                            description={t('analyticsCookiesDesc')}
                            checked={consent.analytics}
                            onChange={(v) => setConsent((prev) => ({ ...prev, analytics: v }))}
                        />

                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setShowSettings(false)}>{t('back')}</Button>
                            <Button size="sm" onClick={() => saveConsent(consent)}>{t('apply')}</Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

interface ConsentRowProps {
    title: string;
    description: string;
    checked: boolean;
    disabled?: boolean;
    onChange?: (value: boolean) => void;
}

function ConsentRow({ title, description, checked, disabled, onChange }: ConsentRowProps) {
    return (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
            <div className="text-sm">
                <p className="font-medium">{title}</p>
                <p className="text-xs text-muted-foreground">{description}</p>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={title}
                disabled={disabled}
                onClick={() => onChange?.(!checked)}
                className={cn(
                    "relative h-6 w-10 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    checked ? "bg-primary" : "bg-muted",
                    disabled && "opacity-60"
                )}
            >
                <span
                    className={cn(
                        "absolute top-1 h-4 w-4 rounded-full bg-white transition-transform",
                        checked ? "translate-x-5" : "translate-x-1"
                    )}
                />
            </button>
        </div>
    );
}
