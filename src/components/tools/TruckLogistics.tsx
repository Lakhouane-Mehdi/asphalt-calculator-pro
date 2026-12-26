"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { NumberInput } from "@/components/ui/NumberInput";
import { Metric } from "@/components/ui/Metric";
import PageHeader from "@/components/layout/PageHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { calculateLogistics, parseLocaleNumber } from "@/lib/calc/calculations";
import { formatNumber } from "@/lib/format";
import { Truck } from "lucide-react";

export default function TruckLogistics() {
    const { t, language } = useLanguage();
    const [plantRate, setPlantRate] = useState("");
    const [truckCapacity, setTruckCapacity] = useState("");
    const [cycleTime, setCycleTime] = useState("");

    const { trucksRequired, loadInterval } = calculateLogistics({
        plantRate: parseLocaleNumber(plantRate),
        truckCapacity: parseLocaleNumber(truckCapacity),
        cycleTime: parseLocaleNumber(cycleTime),
    });
    const dispatches = loadInterval > 0
        ? Array.from({ length: Math.min(Math.max(trucksRequired, 3), 6) }, (_, index) => index * loadInterval)
        : [];

    return (
        <div className="mx-auto max-w-5xl">
            <PageHeader title={t('logistics.title')} description={t('logistics.subtitle')} />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                <Card>
                    <CardContent className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                        <NumberInput label={t('logistics.plantRate')} unit={t('units.tph')} value={plantRate} onChange={setPlantRate} placeholder={t('placeholders.plantRate')} />
                        <NumberInput label={t('logistics.truckCapacity')} unit={t('units.tonnage')} value={truckCapacity} onChange={setTruckCapacity} placeholder={t('placeholders.truckInfo')} />
                        <NumberInput label={t('logistics.cycleTime')} unit={t('units.minutes')} value={cycleTime} onChange={setCycleTime} placeholder={t('placeholders.cycleTime')} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                        <Metric tone="primary" size="xl" label={t('logistics.fleetRequired')} value={trucksRequired} unit={t('logistics.trucks')} hint={t('logistics.matchSpeed')} />
                        <Metric size="xl" label={t('logistics.spacing')} value={formatNumber(loadInterval, language, { maximumFractionDigits: 1 })} unit={t('logistics.mins')} hint={t('logistics.betweenArrivals')} />
                    </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent>
                        <div className="mb-4">
                            <h2 className="text-base font-semibold">{t('logistics.dispatchPlan')}</h2>
                            <p className="mt-1 text-sm text-muted-foreground">{t('logistics.dispatchHint')}</p>
                        </div>
                        {dispatches.length > 0 ? (
                            <ol className="relative space-y-1 before:absolute before:bottom-5 before:left-[17px] before:top-5 before:w-px before:bg-border">
                                {dispatches.map((minutes, index) => (
                                    <li key={index} className="relative flex items-center gap-3 rounded-lg px-1 py-2.5">
                                        <span className="z-10 flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-card text-primary">
                                            <Truck className="h-4 w-4" aria-hidden />
                                        </span>
                                        <span className="flex-1 text-sm font-medium">{t('logistics.truckNumber', { n: index + 1 })}</span>
                                        <span className="tabular text-sm text-muted-foreground">{index === 0 ? t('logistics.start') : `+${formatNumber(minutes, language, { maximumFractionDigits: 1 })} ${t('units.minutes')}`}</span>
                                    </li>
                                ))}
                            </ol>
                        ) : (
                            <div className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                {t('logistics.dispatchEmpty')}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
