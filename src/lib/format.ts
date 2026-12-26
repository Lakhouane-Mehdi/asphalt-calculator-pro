import type { Language } from "./i18n/translations";
import { CURRENCY_SYMBOLS, type Currency } from "./store";

export function localeOf(language: Language): string {
    return language === 'de' ? 'de-DE' : 'en-US';
}

export function formatNumber(value: number, language: Language, options?: Intl.NumberFormatOptions): string {
    return value.toLocaleString(localeOf(language), { maximumFractionDigits: 2, ...options });
}

/** "1.234,50 €" in German, "€1,234.50" in English. */
export function formatMoney(amount: number, language: Language, currency: Currency): string {
    const symbol = CURRENCY_SYMBOLS[currency] ?? '';
    const formatted = amount.toLocaleString(localeOf(language), {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return language === 'de' ? `${formatted} ${symbol}` : `${symbol}${formatted}`;
}
