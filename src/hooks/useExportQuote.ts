"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { generateQuote } from "@/lib/pdf/quote-generator";
import { parseLocaleNumber } from "@/lib/calc/calculations";
import { layerDisplayName } from "@/lib/calc/layer-names";
import { assignInvoiceNumber } from "@/lib/db/jobs";

export function useExportQuote() {
    const { language } = useLanguage();
    const {
        projectName, clientName, tonnage, netTonnage, area, totalCost,
        length, width, pricePerTon, layers,
        currency, wastePercent, documentType, company, issueInvoiceNumber, currentJobId
    } = useStore();

    const handleExport = (signatureData: string | null) => {
        // Assign once and reuse on every re-export of this invoice.
        const invoiceNumber = documentType === 'invoice' ? issueInvoiceNumber() : undefined;

        generateQuote({
            projectName,
            clientName,
            date: new Date().toLocaleDateString(language === 'de' ? 'de-DE' : 'en-US'),
            language,
            documentType,
            invoiceNumber,
            company,
            currency,
            wastePercent: parseLocaleNumber(wastePercent),
            signatureData: signatureData || undefined,
            specs: {
                length,
                width,
                // Resolve positional defaults (Deckschicht/Binderschicht/...) for the PDF
                layers: layers.map((l, idx) => ({
                    ...l,
                    name: layerDisplayName(l.name, idx, layers.length, language),
                })),
            },
            results: {
                area: area.toString(),
                tonnage,
                netTonnage,
                pricePerTon: parseLocaleNumber(pricePerTon),
                totalCost
            }
        });

        if (invoiceNumber && currentJobId != null) {
            void assignInvoiceNumber(currentJobId, invoiceNumber).catch(() => {
                // The number remains in the persisted calculator store and can be saved later.
            });
        }
    };

    return { handleExport };
}
