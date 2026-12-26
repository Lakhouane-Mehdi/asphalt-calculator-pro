"use client";

import { Input } from "@/components/ui/Input";
import { NumberInput } from "@/components/ui/NumberInput";
import { useLanguage } from "@/contexts/LanguageContext";
import { useStore } from "@/lib/store";
import { DEFAULT_VAT_PERCENT } from "@/lib/calc/calculations";

/** Company details printed on invoices (§14 UStG). Persisted in the calculator store. */
export default function CompanyForm() {
    const { t } = useLanguage();
    const { company, updateCompany } = useStore();

    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <Input
                label={t('companyName')}
                value={company.name}
                onChange={(e) => updateCompany({ name: e.target.value })}
                autoComplete="organization"
            />
            <Input
                label={t('companyTaxId')}
                value={company.taxId}
                onChange={(e) => updateCompany({ taxId: e.target.value })}
            />
            <Input
                label={t('companyAddress')}
                value={company.address}
                onChange={(e) => updateCompany({ address: e.target.value })}
                autoComplete="street-address"
                className="sm:col-span-2"
            />
            <Input
                label={t('companyContact')}
                value={company.contact}
                onChange={(e) => updateCompany({ contact: e.target.value })}
            />
            <Input
                label={t('paymentTerms')}
                value={company.paymentTerms}
                onChange={(e) => updateCompany({ paymentTerms: e.target.value })}
            />
            <NumberInput
                label={t('vatRate')}
                unit={t('units.percent')}
                value={company.vatRate}
                onChange={(vatRate) => { if (/^[\d,.]*$/.test(vatRate)) updateCompany({ vatRate }); }}
                placeholder={String(DEFAULT_VAT_PERCENT)}
                hint={t('vatRateHint')}
                maxLength={5}
                className="sm:col-span-2"
            />
            <Input
                label={t('invoicePrefix')}
                value={company.invoicePrefix}
                onChange={(e) => updateCompany({ invoicePrefix: e.target.value })}
            />
            <Input
                label={t('nextInvoiceNumber')}
                type="number"
                min={1}
                inputMode="numeric"
                value={company.nextInvoiceNumber}
                onChange={(e) => updateCompany({ nextInvoiceNumber: Math.max(1, parseInt(e.target.value, 10) || 1) })}
            />
        </div>
    );
}
