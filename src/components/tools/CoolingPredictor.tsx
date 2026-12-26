"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { NumberInput } from "@/components/ui/NumberInput";
import { Metric } from "@/components/ui/Metric";
import PageHeader from "@/components/layout/PageHeader";
import { useLanguage } from "@/contexts/LanguageContext";
import { predictCoolingTime, parseLocaleNumber } from "@/lib/calc/calculations";

const RAPID_THRESHOLD_MIN = 15;

export default function CoolingPredictor() {
    const { t } = useLanguage();
    const [mixTemp, setMixTemp] = useState("160");
    const [airTemp, setAirTemp] = useState("20");
    const [windSpeed, setWindSpeed] = useState("5");
    const [thickness, setThickness] = useState("4");

    const timeAvailable = predictCoolingTime({
        mixTemp: parseLocaleNumber(mixTemp),
        airTemp: parseLocaleNumber(airTemp),
        windSpeed: parseLocaleNumber(windSpeed),
        thickness: parseLocaleNumber(thickness, { decimal: true }) || 4,
    });
    const isTight = timeAvailable > 0 && timeAvailable < RAPID_THRESHOLD_MIN;
    const windowPercent = Math.min(100, (timeAvailable / 60) * 100);

    return (
        <div>
            <PageHeader title={t('cooling.title')} description={t('cooling.subtitle')} />
            <Card>
                <CardContent className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
                    <div className="grid grid-cols-2 gap-4 rounded-lg border border-border bg-background p-4 lg:row-span-3 lg:content-start">
                        <NumberInput label={t('cooling.mixTemp')} unit={t('units.celsius')} value={mixTemp} onChange={setMixTemp} />
                        <NumberInput label={t('cooling.airTemp')} unit={t('units.celsius')} value={airTemp} onChange={setAirTemp} />
                        <NumberInput label={t('cooling.windSpeed')} unit={t('units.kmh')} value={windSpeed} onChange={setWindSpeed} />
                        <NumberInput label={t('cooling.thickness')} unit={t('units.thickness')} value={thickness} onChange={setThickness} />
                    </div>

                    <Metric
                        tone={isTight ? "warning" : "primary"}
                        size="xl"
                        label={t('cooling.timeAvailable')}
                        value={timeAvailable}
                        unit={t('units.minutes')}
                        hint={t('cooling.coreTempNote')}
                    />

                    <div className="space-y-2" aria-label={t('cooling.timeline')}>
                        <div className="relative h-3 overflow-hidden rounded-full bg-muted">
                            <div className={`h-full rounded-full transition-[width] duration-200 ${isTight ? 'bg-warning' : 'bg-primary'}`} style={{ width: `${windowPercent}%` }} />
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>{t('cooling.start')}</span>
                            <span>15 min</span>
                            <span>60 min</span>
                        </div>
                    </div>

                    {isTight && (
                        <p role="alert" className="flex items-start gap-2 rounded-lg border border-warning/40 bg-warning/5 px-3 py-2.5 text-sm text-warning">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                            {t('cooling.warning')}
                        </p>
                    )}

                    <p className="text-xs leading-relaxed text-muted-foreground lg:col-span-2">
                        <span className="font-medium text-foreground">{t('cooling.disclaimerTitle')}.</span>{' '}
                        {t('cooling.disclaimer')}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
