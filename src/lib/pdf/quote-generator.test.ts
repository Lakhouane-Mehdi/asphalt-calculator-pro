import { describe, it, expect } from 'vitest';
import type jsPDF from 'jspdf';
import { buildQuote } from './quote-generator';

type QuoteData = Parameters<typeof buildQuote>[0];

const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

const makeQuote = (layerCount: number, overrides: Partial<QuoteData> = {}): QuoteData => ({
    projectName: 'Testprojekt',
    clientName: 'Testkunde',
    date: '26.12.2026',
    language: 'de',
    currency: 'EUR',
    wastePercent: 3,
    specs: {
        length: '1250',
        width: '5,5',
        layers: Array.from({ length: layerCount }, (_, i) => ({
            name: `Schicht ${i + 1}`, thickness: '4', density: '2.4', tonnage: 57.6,
        })),
    },
    results: { area: 6875.5, tonnage: 59.33, netTonnage: 57.6, pricePerTon: 100, totalCost: 5933 },
    ...overrides,
});

/** Raw content of each page; jsPDF keeps index 0 empty. */
const pagesOf = (doc: jsPDF): string[] =>
    (doc.internal as unknown as { pages: string[][] }).pages.slice(1).map((page) => page.join('\n'));

const pageWith = (pages: string[], text: string) => pages.findIndex((page) => page.includes(text));

describe('buildQuote', () => {
    it.each([1, 2, 3, 4])('fits a quote with %i layer(s) on one page', (count) => {
        expect(pagesOf(buildQuote(makeQuote(count)))).toHaveLength(1);
        expect(pagesOf(buildQuote(makeQuote(count, { signatureData: PNG })))).toHaveLength(1);
    });

    it.each([5, 6, 8, 12, 20, 40])('keeps the costs together with %i layers', (count) => {
        const pages = pagesOf(buildQuote(makeQuote(count)));
        const total = pageWith(pages, 'GESAMTBETRAG');
        expect(total).toBeGreaterThanOrEqual(0);
        expect(pageWith(pages, 'Theoretischer Bedarf')).toBe(total);
        expect(pageWith(pages, 'Zwischensumme')).toBe(total);
    });

    it('puts the signature on the page with the total', () => {
        for (const count of [1, 5, 8, 20]) {
            const pages = pagesOf(buildQuote(makeQuote(count, { signatureData: PNG })));
            expect(pageWith(pages, 'Rechtsverbindliche')).toBe(pageWith(pages, 'GESAMTBETRAG'));
        }
    });

    it('keeps short payment terms on the page with the total, and never drops long ones', () => {
        const company = {
            name: 'Muster Bau GmbH', address: 'Musterweg 1', taxId: 'DE000000000', contact: 'info@example.com',
            vatRate: '19', invoicePrefix: 'RE-', nextInvoiceNumber: 2,
        };
        const invoice = (paymentTerms: string, layerCount: number) => pagesOf(buildQuote(makeQuote(layerCount, {
            documentType: 'invoice', invoiceNumber: 'RE-2026-0001', signatureData: PNG, company: { ...company, paymentTerms },
        })));

        for (const count of [1, 2, 3]) {
            expect(invoice('Zahlbar innerhalb von 14 Tagen ohne Abzug.', count)).toHaveLength(1);
        }
        const long = invoice(`${'Zahlbar innerhalb von 14 Tagen. '.repeat(30)}ENDE`, 3);
        expect(pageWith(long, 'ENDE')).toBeGreaterThanOrEqual(0);
    });

    it('charges the same VAT in every language, and none at 0 %', () => {
        const text = (overrides: Partial<QuoteData>) => pagesOf(buildQuote(makeQuote(1, overrides))).join('\n');

        expect(text({ language: 'de' })).toContain('7.060,27');
        expect(text({ language: 'en' })).toContain('7,060.27');
        expect(text({ language: 'en' })).toContain('VAT');
        expect(text({ language: 'de', vatPercent: 8.1 })).toContain('8,1 %');

        const noVat = text({ language: 'de', vatPercent: 0 });
        expect(noVat).not.toContain('MwSt.');
        expect(noVat).toContain('5.933,00');
    });

    it('prints the service date, or the invoice date when none is given', () => {
        const text = (serviceDate?: string) =>
            pagesOf(buildQuote(makeQuote(1, { documentType: 'invoice', serviceDate }))).join('\n');
        expect(text('20.12.2026')).toContain('Leistungsdatum: 20.12.2026');
        expect(text('20.12.2026')).toContain('Datum: 26.12.2026');
        expect(text()).toContain('Leistungsdatum: 26.12.2026');
    });

    it('marks a thickness that was entered loose', () => {
        const withLoose = (language: 'de' | 'en') => {
            const quote = makeQuote(2, { language });
            quote.specs.layers[1].isLoose = true;
            // jsPDF escapes parentheses in the page content
            return pagesOf(buildQuote(quote)).join('\n').replace(/\\([()])/g, '$1');
        };
        expect(withLoose('de').match(/4 cm \(lose\)/g)).toHaveLength(1);
        expect(withLoose('en').match(/4 cm \(loose\)/g)).toHaveLength(1);
    });

    it('writes measurements in the document language', () => {
        const german = pagesOf(buildQuote(makeQuote(1))).join('\n');
        expect(german).toContain('1.250 m');
        expect(german).toContain('5,5 m');
        expect(german).toContain('6.875,5 m');
        expect(german).toContain('57,6 t');
        expect(german).toContain('2,4 t/m');

        const english = pagesOf(buildQuote(makeQuote(1, { language: 'en' }))).join('\n');
        expect(english).toContain('1,250 m');
        expect(english).toContain('57.6 t');
    });
});
