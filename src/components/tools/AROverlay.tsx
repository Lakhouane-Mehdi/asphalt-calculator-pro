"use client";

import { useState } from "react";
import Webcam from "react-webcam";
import { Camera, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import PageHeader from "@/components/layout/PageHeader";
import { useLanguage } from "@/contexts/LanguageContext";

export default function AROverlay() {
    const { t } = useLanguage();
    const [active, setActive] = useState(false);
    const [tilt, setTilt] = useState(60);
    const [verticalOffset, setVerticalOffset] = useState(0);

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader
                title={`${t('ar.title')} · Beta`}
                description={t('ar.subtitle')}
                actions={
                    <Button onClick={() => setActive((v) => !v)} variant={active ? "outline" : "primary"} size="sm">
                        {active ? <X className="h-4 w-4" /> : <Camera className="h-4 w-4" />}
                        {active ? t('ar.close') : t('ar.view')}
                    </Button>
                }
            />
            <Card>
                <CardContent className="space-y-4">
                    {active ? (
                        <>
                            <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-black [perspective:1000px]">
                                <Webcam
                                    audio={false}
                                    className="absolute inset-0 h-full w-full object-cover"
                                    videoConstraints={{ facingMode: "environment" }}
                                />
                                <div
                                    className="absolute h-[600px] w-[600px] origin-center border-2 border-primary/60 bg-primary/10"
                                    style={{
                                        transform: `rotateX(${tilt}deg) translateY(${verticalOffset}px)`,
                                        backgroundImage:
                                            'linear-gradient(to right, hsl(var(--primary) / 0.35) 1px, transparent 1px),' +
                                            'linear-gradient(to bottom, hsl(var(--primary) / 0.35) 1px, transparent 1px)',
                                        backgroundSize: '50px 50px',
                                    }}
                                >
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="h-3 w-3 rounded-full bg-primary" />
                                    </div>
                                </div>
                                <span className="absolute left-3 top-3 rounded-md bg-black/60 px-2 py-1 text-xs text-white">
                                    {t('ar.gridLabel')}
                                </span>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <label className="space-y-2 text-sm">
                                    <span className="flex justify-between font-medium">
                                        <span>{t('ar.tilt')}</span>
                                        <span className="tabular text-muted-foreground">{tilt}°</span>
                                    </span>
                                    <input type="range" min="0" max="90" value={tilt} onChange={(e) => setTilt(Number(e.target.value))} />
                                </label>
                                <label className="space-y-2 text-sm">
                                    <span className="flex justify-between font-medium">
                                        <span>{t('ar.height')}</span>
                                        <span className="tabular text-muted-foreground">{verticalOffset}</span>
                                    </span>
                                    <input type="range" min="-200" max="200" value={verticalOffset} onChange={(e) => setVerticalOffset(Number(e.target.value))} />
                                </label>
                            </div>

                            <div className="space-y-1 text-xs text-muted-foreground">
                                <p>{t('ar.instruction')}</p>
                                <p className="font-medium text-warning">{t('ar.accuracy')}</p>
                            </div>
                        </>
                    ) : (
                        <EmptyState
                            icon={Camera}
                            title={t('ar.title')}
                            description={t('ar.instruction')}
                            action={
                                <Button onClick={() => setActive(true)} size="sm">
                                    <Camera className="h-4 w-4" />
                                    {t('ar.view')}
                                </Button>
                            }
                        />
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
