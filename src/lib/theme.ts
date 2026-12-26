export type Theme = 'light' | 'dark';

/** Migrate old preferences once; subsequent OS changes never override the choice. */
export function resolveTheme(stored: string | null, prefersDark: boolean): Theme {
    if (stored === 'dark' || stored === 'sunlight') return 'dark';
    if (stored === 'system') return prefersDark ? 'dark' : 'light';
    return 'light';
}
