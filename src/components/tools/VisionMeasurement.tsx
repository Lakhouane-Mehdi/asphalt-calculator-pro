"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import Webcam from "react-webcam";
import { Camera, RotateCcw, Check, Upload, X, Ruler } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import PageHeader from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import { NumberInput } from "@/components/ui/NumberInput";
import { Segmented } from "@/components/ui/Segmented";
import { useLanguage } from "@/contexts/LanguageContext";
import { parseLocaleNumber } from "@/lib/calc/calculations";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

type ReferenceType = 'card' | 'a4' | 'letter' | 'custom';
type Point = { x: number; y: number };

// ID-1 bank card; the on-screen guide box in camera mode is this many pixels wide
const CARD_WIDTH_MM = 85.6;
const REF_BOX_WIDTH_PX = 200;
const DEFAULT_SCALE = (CARD_WIDTH_MM / 1000) / REF_BOX_WIDTH_PX;

// Longest side of each reference object, in metres
const REF_SIZES: Record<Exclude<ReferenceType, 'custom'>, number> = {
    card: 0.0856,
    a4: 0.297,
    letter: 0.2794,
};

export default function VisionMeasurement() {
    const { t, language } = useLanguage();
    const [image, setImage] = useState<string | null>(null);
    const [points, setPoints] = useState<Point[]>([]);
    const [calibrationPoints, setCalibrationPoints] = useState<Point[]>([]);
    const [isCalibrating, setIsCalibrating] = useState(false);
    const [referenceType, setReferenceType] = useState<ReferenceType>('card');
    const [customLength, setCustomLength] = useState("0.1");
    const [scale, setScale] = useState(DEFAULT_SCALE);
    const [calculatedArea, setCalculatedArea] = useState<number | null>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);

    const webcamRef = useRef<Webcam>(null);
    const canvasRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const capture = useCallback(() => {
        const shot = webcamRef.current?.getScreenshot();
        if (!shot) return;
        setImage(shot);
        setIsCameraActive(false);
        setScale(DEFAULT_SCALE);
        setCalibrationPoints([]);
    }, []);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setImage(reader.result as string);
            setIsCameraActive(false);
            setPoints([]);
            setCalculatedArea(null);
            // Uploads have no known scale, so calibration is mandatory
            setScale(0);
            setCalibrationPoints([]);
            setIsCalibrating(true);
        };
        reader.readAsDataURL(file);
    };

    const referenceLength = () =>
        referenceType === 'custom' ? parseLocaleNumber(customLength) || 0.1 : REF_SIZES[referenceType];

    const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!canvasRef.current || !image) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const point = { x: e.clientX - rect.left, y: e.clientY - rect.top };

        if (!isCalibrating) {
            setPoints((prev) => [...prev, point]);
            setCalculatedArea(null);
            return;
        }

        const next = [...calibrationPoints, point];
        setCalibrationPoints(next);
        if (next.length === 2) {
            const distPx = Math.hypot(next[1].x - next[0].x, next[1].y - next[0].y);
            if (distPx > 0) {
                setScale(referenceLength() / distPx);
                setIsCalibrating(false);
            }
        }
    };

    const reset = () => {
        setImage(null);
        setPoints([]);
        setCalibrationPoints([]);
        setCalculatedArea(null);
        setIsCameraActive(false);
        setIsCalibrating(false);
    };

    const startCalibration = () => {
        setCalibrationPoints([]);
        setIsCalibrating(true);
        setScale(0);
        setCalculatedArea(null);
    };

    const selectReference = (type: ReferenceType) => {
        setReferenceType(type);
        startCalibration();
    };

    // Shoelace formula on the tapped polygon, then px² to m² via the calibrated scale
    const calculateArea = () => {
        if (points.length < 3 || scale === 0) return;
        let areaPx = 0;
        for (let i = 0; i < points.length; i++) {
            const p1 = points[i];
            const p2 = points[(i + 1) % points.length];
            areaPx += p1.x * p2.y - p2.x * p1.y;
        }
        areaPx = Math.abs(areaPx) / 2;
        setCalculatedArea(parseFloat((areaPx * scale * scale).toFixed(3)));
    };

    const calibrated = scale > 0;

    return (
        <div className="mx-auto max-w-3xl">
            <PageHeader title={t('vision.title')} description={t('vision.subtitle')} />
            <Card>
            <CardContent className="space-y-4">
                {!isCameraActive && !image && (
                    <div className="space-y-3">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <button
                                type="button"
                                onClick={() => setIsCameraActive(true)}
                                className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Camera className="h-8 w-8 text-muted-foreground" />
                                {t('vision.startCamera')}
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-input text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <Upload className="h-8 w-8 text-muted-foreground" />
                                {t('vision.upload')}
                                <span className="text-xs font-normal text-muted-foreground">{t('vision.uploadHint')}</span>
                            </button>
                            <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                        </div>
                        <p className="text-xs text-muted-foreground">{t('vision.scaleHint')}</p>
                    </div>
                )}

                {isCameraActive && !image && (
                    <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-black">
                        <Webcam
                            audio={false}
                            ref={webcamRef}
                            screenshotFormat="image/jpeg"
                            className="absolute inset-0 h-full w-full object-cover"
                            videoConstraints={{ facingMode: "environment" }}
                        />
                        <div
                            className="absolute flex items-center justify-center rounded border-2 border-primary bg-primary/10"
                            style={{ width: REF_BOX_WIDTH_PX, height: REF_BOX_WIDTH_PX / 1.58 }}
                        >
                            <span className="rounded bg-black/60 px-2 py-1 text-xs font-medium text-white">{t('vision.alignCard')}</span>
                        </div>
                        <Button
                            onClick={capture}
                            aria-label={t('vision.capture')}
                            className="absolute bottom-4 h-14 w-14 rounded-full border-4 border-white/40 bg-white p-0 text-black hover:bg-white/90"
                        >
                            <Camera className="h-6 w-6" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setIsCameraActive(false)}
                            aria-label={t('vision.closeCamera')}
                            className="absolute right-3 top-3 bg-black/50 text-white hover:bg-black/70 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                )}

                {image && (
                    <div className="space-y-4">
                        <div className="space-y-3 rounded-lg border border-border p-3">
                            <div className="space-y-1.5">
                                <span className="block text-sm font-medium">{t('vision.referenceObject')}</span>
                                <Segmented<ReferenceType>
                                    size="sm"
                                    label={t('vision.referenceObject')}
                                    value={referenceType}
                                    onChange={selectReference}
                                    options={[
                                        { value: 'card', label: t('vision.refCard') },
                                        { value: 'a4', label: t('vision.refA4') },
                                        { value: 'letter', label: t('vision.refLetter') },
                                        { value: 'custom', label: t('vision.refCustom') },
                                    ]}
                                />
                            </div>

                            {referenceType === 'custom' && (
                                <NumberInput
                                    label={t('vision.knownLength')}
                                    unit={t('units.length')}
                                    value={customLength}
                                    onChange={setCustomLength}
                                    className="max-w-xs"
                                />
                            )}

                            <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                                <span className={cn("flex items-center gap-1.5 text-sm", calibrated ? "text-success" : "text-warning")}>
                                    <span className={cn("h-2 w-2 rounded-full", calibrated ? "bg-success" : "bg-warning")} />
                                    {calibrated ? t('vision.calibrated') : t('vision.needsCalibration')}
                                </span>
                                <Button size="sm" variant={isCalibrating ? "primary" : "outline"} onClick={startCalibration}>
                                    <Ruler className="h-4 w-4" />
                                    {t('vision.recalibrate')}
                                </Button>
                            </div>
                        </div>

                        <div
                            ref={canvasRef}
                            onClick={handleImageClick}
                            className={cn(
                                "relative aspect-[4/3] cursor-crosshair select-none overflow-hidden rounded-lg bg-black",
                                isCalibrating && "ring-2 ring-primary"
                            )}
                        >
                            <Image src={image} alt="" fill unoptimized className="object-contain" />

                            <svg className="pointer-events-none absolute inset-0 h-full w-full">
                                {calibrationPoints.map((p, i) => (
                                    <circle key={`c-${i}`} cx={p.x} cy={p.y} r="6" className="fill-primary stroke-white stroke-2" />
                                ))}
                                {calibrationPoints.length === 2 && (
                                    <line
                                        x1={calibrationPoints[0].x} y1={calibrationPoints[0].y}
                                        x2={calibrationPoints[1].x} y2={calibrationPoints[1].y}
                                        className="stroke-primary stroke-2"
                                    />
                                )}
                                {!isCalibrating && points.length > 0 && (
                                    <>
                                        <polygon
                                            points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                                            className="fill-primary/25 stroke-primary stroke-2"
                                        />
                                        {points.map((p, i) => (
                                            <circle key={i} cx={p.x} cy={p.y} r="4" className="fill-white" />
                                        ))}
                                    </>
                                )}
                            </svg>

                            <span className="absolute left-3 top-3 rounded bg-black/60 px-2 py-1 text-xs text-white">
                                {isCalibrating
                                    ? t('vision.clickTwoCorners', { n: calibrationPoints.length })
                                    : `${t('vision.tapCorners')} · ${t('vision.points', { n: points.length })}`}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <Button onClick={reset} variant="ghost" size="sm">
                                <RotateCcw className="h-4 w-4" /> {t('vision.retake')}
                            </Button>

                            {calculatedArea !== null ? (
                                <p className="text-right">
                                    <span className="block text-xs text-muted-foreground">{t('vision.measuredArea')}</span>
                                    <span className="tabular text-2xl font-semibold text-primary">
                                        {formatNumber(calculatedArea, language, { maximumFractionDigits: 3 })} {t('units.area')}
                                    </span>
                                </p>
                            ) : (
                                <Button onClick={calculateArea} disabled={points.length < 3 || !calibrated || isCalibrating}>
                                    <Check className="h-4 w-4" /> {t('vision.calculate')}
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </CardContent>
            </Card>
        </div>
    );
}
