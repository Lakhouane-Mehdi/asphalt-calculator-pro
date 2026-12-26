"use client";

import { useState } from "react";
import { MoreHorizontal, ArrowUp, ArrowDown, Copy, Trash2 } from "lucide-react";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { Segmented } from "@/components/ui/Segmented";
import { Dropdown } from "@/components/ui/Dropdown";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore, type Layer } from "@/lib/store";
import { parseLocaleNumber, DEFAULT_COMPACTION_FACTOR } from "@/lib/calc/calculations";
import { layerDisplayName } from "@/lib/calc/layer-names";
import { formatNumber } from "@/lib/format";
import { germanStandards, materialCategories, type MaterialCategory, type MaterialStandard } from "@/lib/domain/standards";

const DEFAULT_CATEGORY: MaterialCategory = 'asphalt';

/** "Asphaltbeton (AC D)" -> "AC D"; falls back to the full name. */
function shortStandardName(std: MaterialStandard): string {
    const match = std.name.match(/\(([^)]+)\)/);
    return match ? match[1] : std.name;
}

/** The standard a layer uses is derived from its name, so it survives reloads and saved jobs. */
function standardFor(layer: Layer): MaterialStandard | undefined {
    return germanStandards.find((s) => s.id !== 'custom' && s.name === layer.name);
}

interface LayerCardProps {
    layer: Layer;
    index: number;
    total: number;
}

export default function LayerCard({ layer, index, total }: LayerCardProps) {
    const { t, language } = useLanguage();
    const { calculatorMode, updateLayer, removeLayer, duplicateLayer, moveLayer } = useStore();

    // Only the category needs local state, for the moment between picking a category and a type
    const [categoryOverride, setCategoryOverride] = useState<MaterialCategory | null>(null);

    const std = standardFor(layer);
    const category = categoryOverride ?? std?.category ?? DEFAULT_CATEGORY;
    const standardId = std?.id ?? 'custom';
    const typeOptions = germanStandards.filter((s) => s.category === category || s.id === 'custom');

    const applyStandard = (next: MaterialStandard | undefined) => {
        if (!next || next.id === 'custom') {
            updateLayer(layer.id, { name: '', compactionFactor: DEFAULT_COMPACTION_FACTOR });
            return;
        }
        updateLayer(layer.id, {
            name: next.name,
            density: next.density.toString(),
            compactionFactor: 1 + (next.compactionOffset || 0),
        });
    };

    const handleCategoryChange = (next: MaterialCategory) => {
        setCategoryOverride(next);
        applyStandard(germanStandards.find((s) => s.category === next));
    };

    const entered = parseLocaleNumber(layer.thickness, { decimal: true });
    const density = parseLocaleNumber(layer.density, { decimal: true });
    const densityWarning = density > 0 && (density < 1 || density > 4) ? t('validation.density') : undefined;
    const compacted = layer.isLoose ? entered / layer.compactionFactor : entered;

    const rangeWarning = (() => {
        if (!std?.minThick || !std?.maxThick || entered <= 0) return undefined;
        if (compacted >= std.minThick && compacted <= std.maxThick) return undefined;
        return t('thicknessOutOfRange', { name: shortStandardName(std), min: std.minThick, max: std.maxThick });
    })();

    const compactionEstimate = (() => {
        const value = layer.isLoose ? compacted : entered * layer.compactionFactor;
        const label = layer.isLoose ? t('estCompacted') : t('estLoose');
        return `${label} ${formatNumber(value, language, { maximumFractionDigits: 1 })} ${t('units.thickness')}`;
    })();

    const name = layerDisplayName(layer.name, index, total, language);

    return (
        <li className="space-y-4 border-b border-border pb-5 last:border-b-0 last:pb-0">
            <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        aria-hidden
                        className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold text-muted-foreground"
                    >
                        {index + 1}
                    </span>
                    <h4 className="truncate text-sm font-medium">{name}</h4>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <p className="tabular text-right text-sm">
                        <span className="text-xs text-muted-foreground">{t('quantity')} </span>
                        <span className="font-semibold">{formatNumber(layer.tonnage ?? 0, language)} {t('units.tonnage')}</span>
                    </p>
                    <Dropdown
                        align="end"
                        items={[
                            { id: 'up', label: t('moveUp'), icon: ArrowUp, disabled: index === 0, onSelect: () => moveLayer(layer.id, -1) },
                            { id: 'down', label: t('moveDown'), icon: ArrowDown, disabled: index === total - 1, onSelect: () => moveLayer(layer.id, 1) },
                            { id: 'duplicate', label: t('duplicateLayer'), icon: Copy, onSelect: () => duplicateLayer(layer.id) },
                            { id: 'remove', label: t('removeLayer'), icon: Trash2, destructive: true, disabled: total <= 1, onSelect: () => removeLayer(layer.id) },
                        ]}
                        trigger={(props) => (
                            <Button variant="ghost" size="icon" className="-mr-2" aria-label={`${t('layerActions')}: ${name}`} {...props}>
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        )}
                    />
                </div>
            </div>

            <div className={`grid gap-4 ${calculatorMode === 'engineer' ? 'sm:grid-cols-2' : ''}`}>
                {calculatorMode === 'engineer' && (
                    <Select
                        label={t('materialCategory')}
                        value={category}
                        onChange={(e) => handleCategoryChange(e.target.value as MaterialCategory)}
                    >
                        {materialCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{t(cat.labelKey)}</option>
                        ))}
                    </Select>
                )}
                <Select
                    label={t('materialType')}
                    value={standardId}
                    onChange={(e) => applyStandard(germanStandards.find((s) => s.id === e.target.value))}
                >
                    {(calculatorMode === 'engineer' ? typeOptions : germanStandards).map((s) => (
                        <option key={s.id} value={s.id}>
                            {s.name}{s.density > 0 ? ` · ${s.density} t/m³` : ''}
                        </option>
                    ))}
                </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <NumberInput
                    label={t('thickness')}
                    unit={t('units.thickness')}
                    value={layer.thickness}
                    onChange={(v) => updateLayer(layer.id, { thickness: v })}
                    placeholder={t('placeholders.thickness')}
                    warning={rangeWarning}
                />
                <NumberInput
                    label={t('density')}
                    unit={t('units.density')}
                    value={layer.density}
                    onChange={(v) => updateLayer(layer.id, { density: v })}
                    placeholder={t('placeholders.density')}
                    warning={densityWarning}
                />
            </div>

            {layer.compactionFactor > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Segmented<'compacted' | 'loose'>
                        size="sm"
                        className="w-auto"
                        label={t('compaction')}
                        value={layer.isLoose ? 'loose' : 'compacted'}
                        onChange={(v) => updateLayer(layer.id, { isLoose: v === 'loose' })}
                        options={[
                            { value: 'compacted', label: t('compacted') },
                            { value: 'loose', label: t('loose') },
                        ]}
                    />
                    {entered > 0 && <p className="tabular text-xs text-muted-foreground">{compactionEstimate}</p>}
                </div>
            )}
        </li>
    );
}
