"use client";

import { Plus } from "lucide-react";
import { Section } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { DEFAULT_COMPACTION_FACTOR } from "@/lib/calc/calculations";
import LayerCard from "./LayerCard";

export default function LayersSection() {
    const { t } = useLanguage();
    const { layers, addLayer } = useStore();

    return (
        <Section id="layers" step="03" title={t('layers')}>
            <ol className="space-y-3">
                {layers.map((layer, index) => (
                    <LayerCard key={layer.id} layer={layer} index={index} total={layers.length} />
                ))}
            </ol>

            <Button
                variant="outline"
                className="w-full border-dashed"
                onClick={() => addLayer({ name: '', thickness: '', density: '2.4', isLoose: false, compactionFactor: DEFAULT_COMPACTION_FACTOR })}
            >
                <Plus className="h-4 w-4" />
                {t('addLayer')}
            </Button>
        </Section>
    );
}
