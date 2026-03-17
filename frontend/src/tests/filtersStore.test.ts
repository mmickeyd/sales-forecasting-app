import { describe, it, expect, beforeEach } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import { useFiltersStore } from '../stores/filtersStore';

describe('filtersStore', () => {
    beforeEach(() => {
        setActivePinia(createPinia());
    });

    it('initializes with empty filters', () => {
        const store = useFiltersStore();
        expect(store.filters.region).toBe('');
        expect(store.filters.store_id).toBe('');
        expect(store.filters.start_date).toBe('');
        expect(store.filters.end_date).toBe('');
        expect(store.uncertainOnly).toBe(false);
    });

    it('setFilters updates filter values', () => {
        const store = useFiltersStore();
        store.setFilters({ region: 'West', store_id: 'store_01' });
        expect(store.filters.region).toBe('West');
        expect(store.filters.store_id).toBe('store_01');
    });

    it('setFilters does a partial update', () => {
        const store = useFiltersStore();
        store.setFilters({ region: 'West' });
        store.setFilters({ store_id: 'store_02' });
        expect(store.filters.region).toBe('West');
        expect(store.filters.store_id).toBe('store_02');
    });

    it('resetFilters clears all values', () => {
        const store = useFiltersStore();
        store.setFilters({ region: 'West', store_id: 'store_01' });
        store.uncertainOnly = true;
        store.resetFilters();
        expect(store.filters.region).toBe('');
        expect(store.filters.store_id).toBe('');
        expect(store.uncertainOnly).toBe(false);
    });
});
