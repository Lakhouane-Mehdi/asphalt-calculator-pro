"use client";

import { useEffect, useState } from "react";
import { RotateCcw, ArrowUpRight } from "lucide-react";
import { Disclosure } from "@/components/ui/Disclosure";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Segmented } from "@/components/ui/Segmented";
import { ConfirmDialog } from "@/components/ui/Dialog";
import PageHeader from "@/components/layout/PageHeader";
import { useStore } from "@/lib/store";
import { useLanguage } from "@/contexts/LanguageContext";
import { useExportQuote } from "@/hooks/useExportQuote";
import { formatNumber, formatMoney } from "@/lib/format";

import ProjectSection from "./ProjectSection";
import DimensionsSection from "./DimensionsSection";
import LayersSection from "./LayersSection";
import ResultPanel from "./ResultPanel";
import DocumentOptions from "./DocumentOptions";
import SignaturePad from "./SignaturePad";

type Mode = 'worker' | 'engineer';

export default function AsphaltCalculator() {
    const { t, language } = useLanguage();
    const {
        projectName, clientName, siteName, length, width,
        calculatorMode, setCalculatorMode,
        tonnage, totalCost, currency, resetProject,
    } = useStore();

    const [signatureData, setSignatureData] = useState<string | null>(null);
    const [signatureVersion, setSignatureVersion] = useState(0);
    const [confirmReset, setConfirmReset] = useState(false);
    const [consentVisible, setConsentVisible] = useState(false);
    const { handleExport } = useExportQuote();

    useEffect(() => {
        const sync = (event: Event) => setConsentVisible(Boolean((event as CustomEvent<boolean>).detail));
        window.addEventListener('consent-visibility', sync);
        try { setConsentVisible(!localStorage.getItem('cookie-consent')); } catch { setConsentVisible(false); }
        return () => window.removeEventListener('consent-visibility', sync);
    }, []);

    const hasProjectData = Boolean(projectName || clientName || siteName || length || width || tonnage > 0);

    const clearSignature = () => {
        setSignatureData(null);
        setSignatureVersion(value => value + 1);
    };

    const resetAll = () => {
        resetProject();
        clearSignature();
    };

    const scrollToResults = () => {
        document.getElementById('results')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    };

    return (
        <>
            <PageHeader
                title={projectName || t('title')}
                description={clientName || undefined}
                className="mb-4 border-b-0 pb-0"
                actions={
                    <>
                        <Segmented<Mode>
                            size="sm"
                            className="w-auto"
                            label={t('viewMode')}
                            value={calculatorMode}
                            onChange={setCalculatorMode}
                            options={[
                                { value: 'worker', label: t('modeWorker') },
                                { value: 'engineer', label: t('modeEngineer') },
                            ]}
                        />
                        <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)} disabled={!hasProjectData}>
                            <RotateCcw className="h-4 w-4" />
                            {t('newProject')}
                        </Button>
                    </>
                }
            />


            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
                <div className="min-w-0">
                    <div className="mb-5 border-b border-border pb-5"><ProjectSection onProjectOpened={clearSignature} /></div>
                    <Card className="min-w-0 p-4 sm:p-5">
                        <DimensionsSection />
                        <div className="mt-4 border-t border-border pt-5"><LayersSection /></div>
                    </Card>
                </div>
                <div className="min-w-0 lg:sticky lg:top-[4.5rem] lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto">
                    <ResultPanel onExport={() => handleExport(signatureData)} />
                </div>
                <div className="min-w-0 lg:col-start-1">
                    <Disclosure title={t('fieldbook.documents')}>
                        <DocumentOptions />
                        <div className="mt-6 border-t border-border pt-4"><SignaturePad key={signatureVersion} onSave={setSignatureData} /></div>
                    </Disclosure>
                </div>
            </div>

            {!consentVisible && <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-card lg:hidden">
                <button type="button" onClick={scrollToResults} aria-label={t('results')} className="focus-ring mx-auto flex min-h-11 w-full max-w-6xl items-center justify-between gap-3 px-4 text-sm sm:px-6">
                    <span className="tabular min-w-0 truncate font-semibold">
                        {formatNumber(tonnage, language)} {t('units.tonnage')}
                        <span className="mx-2 font-normal text-muted-foreground">·</span>
                        {formatMoney(totalCost, language, currency)}
                    </span>
                    <ArrowUpRight aria-hidden className="h-4 w-4 shrink-0 text-primary" />
                </button>
            </div>}

            <ConfirmDialog
                open={confirmReset}
                onClose={() => setConfirmReset(false)}
                onConfirm={resetAll}
                title={t('newProject')}
                description={t('newProjectConfirm')}
                confirmLabel={t('newProject')}
                cancelLabel={t('cancel')}
            />
        </>
    );
}
