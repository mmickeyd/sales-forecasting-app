import type {
    ResultsResponse,
    SummaryResponse,
    Filters,
    SortField,
    SortOrder,
} from '../types';

const BASE_URL = 'http://localhost:8000';

const buildParams = (
    filters: Partial<Filters>,
    extra?: Record<string, string | number>,
): string => {
    const params = new URLSearchParams();

    if (filters.region) params.set('region', filters.region);
    if (filters.store_id) params.set('store_id', filters.store_id);
    if (filters.start_date) params.set('start_date', filters.start_date);
    if (filters.end_date) params.set('end_date', filters.end_date);

    if (extra) {
        Object.entries(extra).forEach(([k, v]) => params.set(k, String(v)));
    }

    return params.toString();
};

export const fetchResults = async (
    filters: Partial<Filters>,
    page: number,
    pageSize: number,
    sortBy: SortField | null,
    sortOrder: SortOrder,
): Promise<ResultsResponse> => {
    const extra: Record<string, string | number> = {
        page,
        page_size: pageSize,
    };
    if (sortBy) {
        extra.sort_by = sortBy;
        extra.sort_order = sortOrder;
    }
    const qs = buildParams(filters, extra);
    const res = await fetch(`${BASE_URL}/results?${qs}`);
    if (!res.ok) throw new Error('Failed to fetch results');
    return res.json();
};

export const fetchSummary = async (
    filters: Partial<Filters>,
): Promise<SummaryResponse> => {
    const qs = buildParams(filters);
    const res = await fetch(`${BASE_URL}/summary?${qs}`);
    if (!res.ok) throw new Error('Failed to fetch summary');
    return res.json();
};
