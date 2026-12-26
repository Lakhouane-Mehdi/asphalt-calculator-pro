"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { NumberInput } from "@/components/ui/NumberInput";
import { Metric } from "@/components/ui/Metric";
import PageHeader from "@/components/layout/PageHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { parseLocaleNumber } from "@/lib/calc/calculations";
import { formatNumber } from "@/lib/format";

// Approximate hot-mix asphalt footprint; RAP replaces energy-intensive virgin binder and aggregate
const CO2_KG_PER_TONNE = 25;
const RAP_CO2_REDUCTION = 0.5;
const BINDER_CONTENT = 0.05;

export default function SustainabilityTools() {
    const { t, language } = useLanguage();
    const { tonnage: storeTonnage } = useStore();

    const [tonnageInput, setTonnageInput] = useState(storeTonnage > 0 ? String(storeTonnage) : "");
    const [rapPercentage, setRapPercentage] = useState("0");

    // Follow the calculator while it has a figure; the field stays editable for ad-hoc checks
    useEffect(() => {
        if (storeTonnage > 0) setTonnageInput(String(storeTonnage));
    }, [storeTonnage]);

    const tonnage = parseLocaleNumber(tonnageInput);
    const rapShare = Math.min(100, Math.max(0, parseLocaleNumber(rapPercentage))) / 100;
    const co2Emission = Math.round(tonnage * CO2_KG_PER_TONNE * (1 - rapShare * RAP_CO2_REDUCTION));
    const baselineEmission = Math.round(tonnage * CO2_KG_PER_TONNE);
    const co2Saved = baselineEmission - co2Emission;
    const binderSaved = Math.round(tonnage * BINDER_CONTENT * rapShare * 1000);
    const fromCalculator = storeTonnage > 0 && tonnage === storeTonnage;

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader title={t('sustainability.title')} description={t('sustainability.subtitle')} />
            <Card>
                <CardContent className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <NumberInput
                            label={t('sustainability.totalTonnage')}
                            unit={t('units.tonnage')}
                            value={tonnageInput}
                            onChange={setTonnageInput}
                            placeholder={t('placeholders.tonnage')}
                            hint={fromCalculator ? t('sustainability.fromCalculator') : undefined}
                        />
                        <NumberInput
                            label={t('sustainability.rapPercent')}
                            unit={t('units.percent')}
                            value={rapPercentage}
                            onChange={setRapPercentage}
                            placeholder={t('placeholders.rap')}
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Metric size="xl" label={t('sustainability.co2')} value={formatNumber(co2Emission, language)} unit={t('units.kg')} hint={`${t('sustainability.baseline')}: ${formatNumber(baselineEmission, language)} kg`} />
                        <Metric
                            tone="primary"
                            size="xl"
                            label={t('sustainability.binderSaved')}
                            value={formatNumber(binderSaved, language)}
                            unit={t('units.kg')}
                            hint={t('sustainability.basedOnRap', { percent: formatNumber(rapShare * 100, language) })}
                        />
                    </div>
                    {co2Saved > 0 && (
                        <p className="rounded-lg border border-success/30 bg-success/5 px-4 py-3 text-sm text-success">
                            {t('sustainability.co2Saved', { amount: formatNumber(co2Saved, language) })}
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
