export interface StoreResult {
    store_id: string;
    region: string;
    date: string;
    baseline_revenue: number;
    observed_revenue: number;
    delta: number;
    ci_lower: number;
    ci_upper: number;
    transactions: number | null;
    notes?: string;
}

export interface ResultsResponse {
    page: number;
    page_size: number;
    total: number;
    results: StoreResult[];
}

export interface SummaryResponse {
    total: number;
    delta: {
        min: number | null;
        max: number | null;
        avg: number | null;
    };
    uncertain_rate: number;
    regions: { region: string; count: number }[];
}

export interface Filters {
    region: string;
    store_id: string;
    start_date: string;
    end_date: string;
}

export type SortField =
    | 'delta'
    | 'transactions'
    | 'date'
    | 'baseline_revenue'
    | 'observed_revenue'
    | 'region'
    | 'store_id';

export type SortOrder = 'asc' | 'desc';
