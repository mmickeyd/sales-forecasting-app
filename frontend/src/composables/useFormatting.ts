export const useFormatting = () => {
    const formatCurrency = (value: number | null | undefined): string => {
        if (value === null || value === undefined || isNaN(value)) return '—';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(value);
    };

    const formatDelta = (value: number | null | undefined): string => {
        if (value === null || value === undefined || isNaN(value)) return '—';
        const formatted = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(Math.abs(value));
        return value >= 0 ? `+${formatted}` : `-${formatted}`;
    };

    const deltaClass = (value: number | null | undefined): string => {
        if (!value) return 'text-gray-500';
        if (value > 0) return 'text-green-600';
        if (value < 0) return 'text-red-600';
        return 'text-gray-500';
    };

    const isUncertain = (row: {
        ci_lower: number | null;
        ci_upper: number | null;
        baseline_revenue: number | null;
    }): boolean => {
        if (
            row.ci_lower == null ||
            row.ci_upper == null ||
            row.baseline_revenue == null
        )
            return false;
        return (
            row.ci_lower < row.baseline_revenue &&
            row.baseline_revenue < row.ci_upper
        );
    };

    return { formatCurrency, formatDelta, deltaClass, isUncertain };
};
