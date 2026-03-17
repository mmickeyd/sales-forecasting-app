import { describe, it, expect } from 'vitest';

function formatCurrency(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) return '—';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(value);
}

function formatDelta(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) return '—';
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Math.abs(value));
    return value >= 0 ? `+${formatted}` : `-${formatted}`;
}

function isUncertain(
    ci_lower: number | null,
    ci_upper: number | null,
    baseline_revenue: number | null,
): boolean {
    if (ci_lower == null || ci_upper == null || baseline_revenue == null)
        return false;
    return ci_lower < baseline_revenue && baseline_revenue < ci_upper;
}

describe('formatCurrency', () => {
    it('formats positive values as USD', () => {
        expect(formatCurrency(1234.5)).toBe('$1,234.50');
    });
    it('formats zero correctly', () => {
        expect(formatCurrency(0)).toBe('$0.00');
    });
    it('formats negative values correctly', () => {
        expect(formatCurrency(-500)).toBe('-$500.00');
    });
    it('returns dash for null', () => {
        expect(formatCurrency(null as any)).toBe('—');
    });
    it('returns dash for undefined', () => {
        expect(formatCurrency(undefined as any)).toBe('—');
    });
});

describe('formatDelta', () => {
    it('prefixes positive delta with +', () => {
        expect(formatDelta(320.12)).toBe('+$320.12');
    });
    it('prefixes negative delta with -', () => {
        expect(formatDelta(-50)).toBe('-$50.00');
    });
    it('treats zero as positive', () => {
        expect(formatDelta(0)).toBe('+$0.00');
    });
    it('returns dash for null', () => {
        expect(formatDelta(null as any)).toBe('—');
    });
});

describe('isUncertain', () => {
    it('returns true when baseline is inside CI range', () => {
        expect(isUncertain(1400, 2000, 1700)).toBe(true);
    });
    it('returns false when baseline is below CI range', () => {
        expect(isUncertain(1400, 2000, 1000)).toBe(false);
    });
    it('returns false when baseline is above CI range', () => {
        expect(isUncertain(1400, 2000, 2500)).toBe(false);
    });
    it('returns false when baseline equals ci_lower boundary', () => {
        expect(isUncertain(1400, 2000, 1400)).toBe(false);
    });
    it('returns false when any value is null', () => {
        expect(isUncertain(null as any, 2000, 1700)).toBe(false);
    });
});
