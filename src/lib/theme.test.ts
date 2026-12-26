import { describe, it, expect } from 'vitest';
import { resolveTheme } from './theme';

describe('two-theme migration', () => {
    it.each([
        ['light', true, 'light'], ['dark', false, 'dark'],
        ['sunlight', false, 'dark'], ['system', true, 'dark'],
        ['system', false, 'light'], [null, true, 'light'], ['invalid', true, 'light'],
    ] as const)('migrates %s with OS dark=%s to %s', (stored, dark, expected) => {
        expect(resolveTheme(stored, dark)).toBe(expected);
    });
});
