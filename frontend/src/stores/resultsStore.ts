import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type {
    StoreResult,
    SummaryResponse,
    SortField,
    SortOrder,
} from '../types';
import { fetchResults, fetchSummary } from '../api';
import { useFiltersStore } from './filtersStore';

export const useResultsStore = defineStore('results', () => {
    const allResults = ref<StoreResult[]>([]);
    const summary = ref<SummaryResponse | null>(null);
    const total = ref(0);
    const page = ref(1);
    const pageSize = ref(25);
    const loading = ref(false);
    const error = ref<string | null>(null);
    const sortBy = ref<SortField | null>(null);
    const sortOrder = ref<SortOrder>('desc');

    const results = computed(() => {
        const filtersStore = useFiltersStore();
        if (filtersStore.uncertainOnly) {
            return allResults.value.filter(
                (r) =>
                    r.ci_lower < r.baseline_revenue &&
                    r.baseline_revenue < r.ci_upper,
            );
        }
        return allResults.value;
    });

    const loadResults = async (): Promise<void> => {
        const filtersStore = useFiltersStore();
        loading.value = true;
        error.value = null;

        try {
            const [resultsData, summaryData] = await Promise.all([
                fetchResults(
                    filtersStore.filters,
                    page.value,
                    pageSize.value,
                    sortBy.value,
                    sortOrder.value,
                ),
                fetchSummary(filtersStore.filters),
                new Promise((resolve) => setTimeout(resolve, 600)),
            ]);

            allResults.value = resultsData.results;
            total.value = resultsData.total;
            summary.value = summaryData;
        } catch (e) {
            error.value = 'Failed to load data. Is the backend running?';
        } finally {
            loading.value = false;
        }
    };

    const setPage = (newPage: number): void => {
        page.value = newPage;
        loadResults();
    };

    const setSort = (field: SortField): void => {
        if (sortBy.value === field) {
            sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc';
        } else {
            sortBy.value = field;
            sortOrder.value = 'desc';
        }
        page.value = 1;
        loadResults();
    };

    return {
        results,
        allResults,
        summary,
        total,
        page,
        pageSize,
        loading,
        error,
        sortBy,
        sortOrder,
        loadResults,
        setPage,
        setSort,
    };
});
