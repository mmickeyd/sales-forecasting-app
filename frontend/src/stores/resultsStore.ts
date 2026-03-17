import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { StoreResult, SummaryResponse } from '../types';
import { fetchResults, fetchSummary } from '../api';
import { useFiltersStore } from './filtersStore';

export const useResultsStore = defineStore('results', () => {
    const results = ref<StoreResult[]>([]);
    const summary = ref<SummaryResponse | null>(null);
    const total = ref(0);
    const page = ref(1);
    const pageSize = ref(25);
    const loading = ref(false);
    const error = ref<string | null>(null);

    async function loadResults() {
        const filtersStore = useFiltersStore();
        loading.value = true;
        error.value = null;

        try {
            const [resultsData, summaryData] = await Promise.all([
                fetchResults(filtersStore.filters, page.value, pageSize.value),
                fetchSummary(filtersStore.filters),
                new Promise((resolve) => setTimeout(resolve, 400)),
            ]);

            results.value = resultsData.results;
            total.value = resultsData.total;
            summary.value = summaryData;
        } catch (e) {
            error.value = 'Failed to load data. Is the backend running?';
        } finally {
            loading.value = false;
        }
    }

    function setPage(newPage: number) {
        page.value = newPage;
        loadResults();
    }

    return {
        results,
        summary,
        total,
        page,
        pageSize,
        loading,
        error,
        loadResults,
        setPage,
    };
});
