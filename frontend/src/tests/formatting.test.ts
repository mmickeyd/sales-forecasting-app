import { describe, it, expect } from 'vitest';

function formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(value);
}

function formatDelta(value: number): string {
    const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
    }).format(Math.abs(value));
    return value >= 0 ? `+${formatted}` : `-${formatted}`;
}

function isUncertain(
    ci_lower: number,
    ci_upper: number,
    baseline_revenue: number,
): boolean {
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
});
