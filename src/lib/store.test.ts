import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import { formatIsoDate, todayIso } from './dates';

type Store = typeof import('./store').useStore;
let useStore: Store;

/** What a browser holds from before the VAT rate and invoice dates existed. */
const OLD_STATE = {
    projectName: 'Alt', documentType: 'invoice', invoiceNumber: 'RE-2026-0007',
    company: {
        name: 'Muster Bau GmbH', address: 'Musterweg 1', taxId: 'DE000000000', contact: '',
        paymentTerms: '14 Tage', invoicePrefix: 'RE-', nextInvoiceNumber: 8,
    },
};

beforeAll(async () => {
    const data = new Map([['asphalt-calculator-store', JSON.stringify({ state: OLD_STATE, version: 0 })]]);
    vi.stubGlobal('localStorage', {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
    });
    ({ useStore } = await import('./store'));
});

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe('state saved by an older version', () => {
    it('gains the default VAT rate and keeps the company details', () => {
        const { company, serviceDate } = useStore.getState();
        expect(company).toEqual({ ...OLD_STATE.company, vatRate: '19' });
        expect(serviceDate).toBe('');
    });

    it('keeps an already issued number and fixes its date on the next export', () => {
        vi.setSystemTime(new Date(2026, 11, 26, 12));
        expect(useStore.getState().issueInvoice()).toEqual({ number: 'RE-2026-0007', date: '2026-12-26' });
        vi.setSystemTime(new Date(2027, 0, 5, 12));
        expect(useStore.getState().issueInvoice()).toEqual({ number: 'RE-2026-0007', date: '2026-12-26' });
        expect(useStore.getState().company.nextInvoiceNumber).toBe(8);
    });
});

describe('invoice dates', () => {
    it('keeps number and date when the invoice is exported again later', () => {
        useStore.getState().resetProject();
        vi.setSystemTime(new Date(2026, 11, 26, 12));
        const first = useStore.getState().issueInvoice();
        expect(first).toEqual({ number: 'RE-2026-0008', date: '2026-12-26' });

        vi.setSystemTime(new Date(2027, 1, 3, 12));
        expect(useStore.getState().issueInvoice()).toEqual(first);

        useStore.getState().resetProject();
        expect(useStore.getState().issueInvoice()).toEqual({ number: 'RE-2027-0009', date: '2027-02-03' });
    });

    it('accepts a service date, clears it, and ignores anything else', () => {
        const { setServiceDate } = useStore.getState();
        setServiceDate('2026-12-20');
        setServiceDate('20.12.2026');
        expect(useStore.getState().serviceDate).toBe('2026-12-20');
        setServiceDate('');
        expect(useStore.getState().serviceDate).toBe('');
    });

    it('uses the local day and formats it per language', () => {
        vi.setSystemTime(new Date(2026, 11, 26, 0, 5));
        expect(todayIso()).toBe('2026-12-26');
        expect(formatIsoDate('2026-12-26', 'de-DE')).toBe('26.12.2026');
        expect(formatIsoDate('2026-12-26', 'en-US')).toBe('12/26/2026');
        expect(formatIsoDate('', 'de-DE')).toBe('');
        expect(formatIsoDate(undefined, 'de-DE')).toBe('');
    });
});
