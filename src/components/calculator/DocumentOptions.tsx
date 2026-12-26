"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { Section } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { NumberInput } from "@/components/ui/NumberInput";
import { Select } from "@/components/ui/Select";
import { Segmented } from "@/components/ui/Segmented";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore, CURRENCY_SYMBOLS, type Currency } from "@/lib/store";
import { parseLocaleNumber } from "@/lib/calc/calculations";

const CURRENCIES = Object.keys(CURRENCY_SYMBOLS) as Currency[];

type DocumentType = 'quote' | 'invoice';

export default function DocumentOptions() {
    const { t } = useLanguage();
    const {
        currency, setCurrency,
        wastePercent, setWastePercent,
        documentType, setDocumentType,
        serviceDate, setServiceDate,
        company,
    } = useStore();

    const invoiceReady = Boolean(company.name && company.address && company.taxId);
    const showInvoiceWarning = documentType === 'invoice' && !invoiceReady;
    const waste = parseLocaleNumber(wastePercent);
    const wasteWarning = waste < 0 || waste > 30 ? t('validation.waste') : undefined;

    return (
        <Section title={t('documentSection')} description={t('companyInSettings')}>
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                    <span className="block text-sm font-medium">{t('documentType')}</span>
                    <Segmented<DocumentType>
                        label={t('documentType')}
                        value={documentType}
                        onChange={setDocumentType}
                        options={[
                            { value: 'quote', label: t('docQuote') },
                            { value: 'invoice', label: t('docInvoice') },
                        ]}
                    />
                </div>
                <Select label={t('currency')} value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
                    {CURRENCIES.map((code) => (
                        <option key={code} value={code}>{code} ({CURRENCY_SYMBOLS[code]})</option>
                    ))}
                </Select>
                <NumberInput
                    label={t('wastePercent')}
                    unit={t('units.percent')}
                    value={wastePercent}
                    onChange={setWastePercent}
                    placeholder="3"
                    hint={wasteWarning ? undefined : t('wasteHint')}
                    warning={wasteWarning}
                />
            </div>

            {documentType === 'invoice' && (
                <Input
                    type="date"
                    label={t('serviceDate')}
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    hint={t('serviceDateHint')}
                    className="sm:max-w-xs"
                />
            )}

            {showInvoiceWarning && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/40 bg-warning/5 px-3 py-2.5 text-sm text-warning">
                    <span className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                        {t('invoiceMissingDetails')}
                    </span>
                    <Link href="/settings#company" className="focus-ring inline-flex items-center gap-1 rounded-md font-medium underline-offset-4 hover:underline">
                        {t('openSettings')} <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                </div>
            )}
        </Section>
    );
}
