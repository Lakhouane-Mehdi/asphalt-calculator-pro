/** Calendar dates are stored as "YYYY-MM-DD", the format of <input type="date">. */
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isIsoDate(value: string): boolean {
    return ISO_DATE.test(value);
}

/** Today in the user's own time zone; toISOString() would give the UTC day. */
export function todayIso(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "26.12.2026" in German, "12/26/2026" in English. Empty for anything that is not a date. */
export function formatIsoDate(value: string | undefined, locale: string): string {
    const match = ISO_DATE.exec(value ?? '');
    if (!match) return '';
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])).toLocaleDateString(locale);
}
