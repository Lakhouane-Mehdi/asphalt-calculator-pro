"use client";

import { Download } from "lucide-react";
import { Card, CardHeader, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { NumberInput } from "@/components/ui/NumberInput";
import { Metric } from "@/components/ui/Metric";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore, CURRENCY_SYMBOLS } from "@/lib/store";
import { layerDisplayName } from "@/lib/calc/layer-names";
import { parseLocaleNumber } from "@/lib/calc/calculations";
import { formatNumber, formatMoney } from "@/lib/format";
import PDFReportButton from "./PDFReportButton";

interface ResultPanelProps {
    onExport: () => void;
}

export default function ResultPanel({ onExport }: ResultPanelProps) {
    const { t, language } = useLanguage();
    const {
        tonnage, netTonnage, area, layers, wastePercent,
        pricePerTon, setPricePerTon, totalCost, currency, documentType,
    } = useStore();

    const waste = parseLocaleNumber(wastePercent);
    const showWaste = waste > 0 && netTonnage > 0;
    const totalThickness = layers.reduce((sum, l) => {
        const cm = parseLocaleNumber(l.thickness, { decimal: true });
        return sum + (l.isLoose ? cm / l.compactionFactor : cm);
    }, 0);
    const canExport = tonnage > 0;
    const exportLabel = documentType === 'invoice' ? t('exportInvoicePdf') : t('exportQuotePdf');

    return (
        <Card id="results" className="scroll-mt-20 overflow-hidden border-primary/30">
            <CardHeader
                title={`04 · ${t('results')}`}
                className="bg-secondary/50"
                actions={
                    <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <span aria-hidden className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
                        </span>
                        {t('liveCalculated')}
                    </span>
                }
            />
            <CardContent className="space-y-4 !p-4 sm:!p-5">
                <div className="rounded-lg py-2 text-foreground">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] opacity-65">{t('requiredTonnage')}</p>
                    <p className="tabular mt-2 break-words text-3xl font-semibold tracking-tight">
                        {formatNumber(tonnage, language)} <span className="text-xl font-medium opacity-60">{t('units.tonnage')}</span>
                    </p>
                    {showWaste && <p className="mt-2 text-xs opacity-65">{t('netTonnage')} {formatNumber(netTonnage, language)} {t('units.tonnage')} · +{formatNumber(waste, language)} % {t('withWaste')}</p>}
                </div>

                <dl className="grid grid-cols-2 gap-4 py-2">
                    <Metric
                        variant="plain"
                        size="sm"
                        label={t('estCoverage')}
                        value={formatNumber(area, language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        unit={t('units.area')}
                    />
                    <Metric
                        variant="plain"
                        size="sm"
                        label={t('totalThickness')}
                        value={formatNumber(totalThickness, language, { maximumFractionDigits: 1 })}
                        unit={t('units.thickness')}
                    />
                </dl>

                {layers.length > 1 && (
                    <div>
                        <p className="mb-2 text-xs font-medium text-muted-foreground">{t('layerBreakdown')}</p>
                        <ul className="divide-y divide-border text-sm">
                            {layers.map((layer, idx) => (
                                <li key={layer.id} className="flex items-center justify-between gap-3 px-3 py-2">
                                    <span className="truncate">{layerDisplayName(layer.name, idx, layers.length, language)}</span>
                                    <span className="tabular shrink-0 font-medium">
                                        {formatNumber(layer.tonnage ?? 0, language)} {t('units.tonnage')}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="space-y-4 border-t border-border pt-4">
                    <NumberInput
                        label={t('pricePerTon')}
                        unit={`${CURRENCY_SYMBOLS[currency]}/t`}
                        value={pricePerTon}
                        onChange={setPricePerTon}
                        placeholder={t('placeholders.price')}
                    />
                    <div className="rounded-lg bg-primary p-5 text-primary-foreground">
                        <p className="text-xs font-medium">
                            {t('totalEstimate')}
                            <span className="ml-1">({t('excludingVat')})</span>
                        </p>
                        <p className="tabular mt-2 break-words text-4xl font-semibold tracking-tight">
                            {formatMoney(totalCost, language, currency)}
                        </p>
                    </div>
                </div>

                <div className="space-y-2 border-t border-border pt-4">
                    <Button className="w-full" disabled={!canExport} onClick={onExport}>
                        <Download className="h-4 w-4" />
                        {exportLabel}
                    </Button>
                    <PDFReportButton disabled={!canExport} />
                    {!canExport && <p className="text-xs text-muted-foreground">{t('exportHint')}</p>}
                </div>
            </CardContent>
        </Card>
    );
}
