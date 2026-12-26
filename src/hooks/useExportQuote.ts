"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { generateQuote } from "@/lib/pdf/quote-generator";
import { parseLocaleNumber, parseVatPercent } from "@/lib/calc/calculations";
import { layerDisplayName } from "@/lib/calc/layer-names";
import { assignInvoice } from "@/lib/db/jobs";
import { formatIsoDate, todayIso } from "@/lib/dates";
import { localeOf } from "@/lib/format";

export function useExportQuote() {
    const { language } = useLanguage();
    const {
        projectName, clientName, tonnage, netTonnage, area, totalCost,
        length, width, pricePerTon, layers,
        currency, wastePercent, documentType, company, issueInvoice, serviceDate, currentJobId
    } = useStore();

    const handleExport = (signatureData: string | null) => {
        // Number and date are assigned once and reused on every re-export of this invoice.
        const invoice = documentType === 'invoice' ? issueInvoice() : undefined;
        const locale = localeOf(language);

        generateQuote({
            projectName,
            clientName,
            date: formatIsoDate(invoice?.date ?? todayIso(), locale),
            serviceDate: formatIsoDate(serviceDate, locale) || undefined,
            language,
            documentType,
            invoiceNumber: invoice?.number,
            company,
            vatPercent: parseVatPercent(company.vatRate),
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
                area,
                tonnage,
                netTonnage,
                pricePerTon: parseLocaleNumber(pricePerTon),
                totalCost
            }
        });

        if (invoice && currentJobId != null) {
            void assignInvoice(currentJobId, invoice.number, invoice.date).catch(() => {
                // Number and date remain in the persisted calculator store and can be saved later.
            });
        }
    };

    return { handleExport };
}
