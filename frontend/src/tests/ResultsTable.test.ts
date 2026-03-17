import { describe, it, expect, beforeEach, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import { setActivePinia, createPinia } from 'pinia';
import { useResultsStore } from '../stores/resultsStore';
import ResultsTable from '../components/ResultsTable.vue';

vi.mock('vue-chartjs', () => ({
    Line: { template: '<div />' },
}));

const mockResults = [
    {
        store_id: 'store_01',
        region: 'West',
        date: '2024-01-01',
        baseline_revenue: 1800,
        observed_revenue: 2000,
        delta: 200,
        ci_lower: 1600,
        ci_upper: 2200,
        transactions: 120,
        notes: undefined,
    },
    {
        store_id: 'store_02',
        region: 'East',
        date: '2024-01-01',
        baseline_revenue: 500,
        observed_revenue: 2000,
        delta: 1500,
        ci_lower: 1800,
        ci_upper: 2200,
        transactions: 95,
        notes: undefined,
    },
];

describe('ResultsTable', () => {
    let pinia: ReturnType<typeof createPinia>;

    beforeEach(() => {
        pinia = createPinia();
        setActivePinia(pinia);
    });

    it('renders a row for each result', () => {
        const store = useResultsStore();
        store.allResults = mockResults;
        store.total = mockResults.length;
        store.loading = false;

        const wrapper = mount(ResultsTable, {
            global: { plugins: [pinia] },
        });

        const rows = wrapper.findAll('tbody tr');
        expect(rows).toHaveLength(2);
    });

    it('shows uncertain badge when baseline is inside CI range', () => {
        const store = useResultsStore();
        store.allResults = mockResults;
        store.total = mockResults.length;
        store.loading = false;

        const wrapper = mount(ResultsTable, {
            global: { plugins: [pinia] },
        });

        const badges = wrapper.findAll('.bg-yellow-100');
        expect(badges.length).toBeGreaterThan(0);
    });

    it('shows confident badge when baseline is outside CI range', () => {
        const store = useResultsStore();
        store.allResults = mockResults;
        store.total = mockResults.length;
        store.loading = false;

        const wrapper = mount(ResultsTable, {
            global: { plugins: [pinia] },
        });

        const badges = wrapper.findAll('.bg-green-100');
        expect(badges.length).toBeGreaterThan(0);
    });

    it('shows empty state when results are empty', () => {
        const store = useResultsStore();
        store.allResults = [];
        store.total = 0;
        store.loading = false;

        const wrapper = mount(ResultsTable, {
            global: { plugins: [pinia] },
        });

        expect(wrapper.text()).toContain('No results found');
    });

    it('shows error state when error is set', () => {
        const store = useResultsStore();
        store.allResults = [];
        store.error = 'Failed to load data. Is the backend running?';
        store.loading = false;

        const wrapper = mount(ResultsTable, {
            global: { plugins: [pinia] },
        });

        expect(wrapper.text()).toContain('Failed to load data');
    });
});
