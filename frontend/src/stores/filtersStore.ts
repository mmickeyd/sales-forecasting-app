import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { Filters } from '../types';

export const useFiltersStore = defineStore('filters', () => {
    const filters = ref<Filters>({
        region: '',
        store_id: '',
        start_date: '',
        end_date: '',
    });

    const uncertainOnly = ref(false);

    const setFilters = (newFilters: Partial<Filters>) => {
        filters.value = { ...filters.value, ...newFilters };
    };

    const resetFilters = () => {
        filters.value = {
            region: '',
            store_id: '',
            start_date: '',
            end_date: '',
        };
        uncertainOnly.value = false;
    };

    return { filters, uncertainOnly, setFilters, resetFilters };
});
