"use client";

import { Section } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NumberInput } from "@/components/ui/NumberInput";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { formatNumber } from "@/lib/format";
import ProjectDrawing from "./ProjectDrawing";
import { Disclosure } from "@/components/ui/Disclosure";

export default function DimensionsSection() {
    const { t, language } = useLanguage();
    const { length, width, area, setSpecs } = useStore();

    return (
        <Section id="dimensions" step="02" title={t('dimensions')}>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <NumberInput
                    label={t('length')}
                    unit={t('units.length')}
                    value={length}
                    onChange={(v) => setSpecs({ length: v })}
                    placeholder={t('placeholders.length')}
                />
                <NumberInput
                    label={t('width')}
                    unit={t('units.length')}
                    value={width}
                    onChange={(v) => setSpecs({ width: v })}
                    placeholder={t('placeholders.width')}
                />
                <Input
                    label={t('area')}
                    unit={t('units.area')}
                    computed={t('computed')}
                    value={formatNumber(area, language, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    tabIndex={-1}
                    className="col-span-2 sm:col-span-1"
                />
            </div>
            <Disclosure title={t('fieldbook.plan')}><ProjectDrawing /></Disclosure>
        </Section>
    );
}
