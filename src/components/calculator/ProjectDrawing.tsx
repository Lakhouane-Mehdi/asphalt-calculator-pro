"use client";

import { useId } from "react";
import { useStore } from "@/lib/store";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatNumber } from "@/lib/format";
import { parseLocaleNumber } from "@/lib/calc/calculations";
import { layerDisplayName } from "@/lib/calc/layer-names";

/** Schematic only: dimensions and compacted layer depths come from the existing store. */
export default function ProjectDrawing() {
    const { length, width, layers } = useStore();
    const { language, t } = useLanguage();
    const patternId = useId();
    const depths = layers.map(layer => {
        const entered = parseLocaleNumber(layer.thickness, { decimal: true });
        return layer.isLoose ? entered / layer.compactionFactor : entered;
    });
    const total = depths.reduce((sum, depth) => sum + depth, 0);
    return (
        <figure className="space-y-4">
            <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{t('fieldbook.plan')}</span>
                <span>{t('fieldbook.schematic')}</span>
            </figcaption>
            <svg viewBox="0 0 480 190" role="img" aria-label={`${t('length')}: ${length || '0'} m, ${t('width')}: ${width || '0'} m`} className="w-full text-primary">
                <defs><pattern id={patternId} width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="0.6" fill="currentColor" opacity="0.3" /></pattern></defs>
                <path d="M30 75H408M30 157H408" stroke="currentColor" opacity="0.35" />
                <rect x="30" y="83" width="378" height="66" fill="currentColor" opacity="0.1" />
                <rect x="30" y="83" width="378" height="66" fill={`url(#${patternId})`} />
                <path d="M30 116H408" stroke="currentColor" strokeDasharray="18 12" opacity="0.6" />
                <path d="M30 35V65M408 35V65M30 49H408M30 49l7-4m-7 4 7 4M408 49l-7-4m7 4-7 4M425 83h25M425 149h25M438 83v66m0-66-4 7m4-7 4 7m-4 59-4-7m4 7 4-7" stroke="currentColor" fill="none" />
                <text x="219" y="34" textAnchor="middle" fill="currentColor" fontSize="14">{formatNumber(parseLocaleNumber(length), language)} m</text>
                <text x="455" y="120" textAnchor="middle" fill="currentColor" fontSize="12" transform="rotate(-90 455 120)">{formatNumber(parseLocaleNumber(width), language)} m</text>
                <path d="M60 172H165m15 0h70m25 0h100" stroke="currentColor" opacity="0.2" />
            </svg>
            <div className="border-t border-border pt-4">
                <p className="mb-3 text-xs font-medium">{t('fieldbook.section')}</p>
                <div className="flex gap-4">
                    <div aria-hidden className="flex w-24 shrink-0 flex-col overflow-hidden rounded-sm border border-border sm:w-32">
                        {layers.map((layer, index) => <div key={layer.id} className="min-h-8 border-b border-card bg-primary" style={{ flexGrow: total > 0 ? depths[index] / total : 1, opacity: Math.max(0.2, 0.85 - index * 0.15) }} />)}
                        <div className="h-6 bg-muted" />
                    </div>
                    <ul className="min-w-0 flex-1 space-y-2">
                        {layers.map((layer, index) => <li key={layer.id} className="flex min-h-8 items-center justify-between gap-3 text-xs">
                            <span className="min-w-0 break-words text-muted-foreground">{layerDisplayName(layer.name, index, layers.length, language)}</span>
                            <span className="tabular shrink-0 font-semibold">{formatNumber(depths[index], language)} cm</span>
                        </li>)}
                        <li className="text-[11px] text-muted-foreground">{t('fieldbook.ground')}</li>
                    </ul>
                </div>
            </div>
        </figure>
    );
}
