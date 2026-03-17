from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
from models import StoreResult, ResultsResponse
from data import load_data

app = FastAPI(title="Revenue Explorer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SORTABLE_FIELDS = {"delta", "transactions", "date", "baseline_revenue", "observed_revenue", "region", "store_id"}

def apply_filters(
    data: list[dict],
    region: Optional[str],
    store_id: Optional[str],
    start_date: Optional[str],
    end_date: Optional[str],
) -> list[dict]:
    if region:
        data = [r for r in data if r["region"].lower() == region.lower()]
    if store_id:
        data = [r for r in data if r["store_id"].lower() == store_id.lower()]
    if start_date:
        data = [r for r in data if r["date"] >= start_date]
    if end_date:
        data = [r for r in data if r["date"] <= end_date]
    return data

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/results", response_model=ResultsResponse)
def get_results(
    region: Optional[str] = Query(default=None),
    store_id: Optional[str] = Query(default=None),
    start_date: Optional[str] = Query(default=None),
    end_date: Optional[str] = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=200),
    sort_by: Optional[str] = Query(default=None),
    sort_order: str = Query(default="desc"),
):
    data = apply_filters(load_data(), region, store_id, start_date, end_date)

    # Compute delta on all rows before sorting
    for row in data:
        row["delta"] = row["observed_revenue"] - row["baseline_revenue"]

    # Sorting
    if sort_by and sort_by in SORTABLE_FIELDS:
        reverse = sort_order.lower() == "desc"
        data = sorted(
            data,
            key=lambda r: (r.get(sort_by) is None, r.get(sort_by) if r.get(sort_by) is not None else ""),
            reverse=reverse
        )

    total = len(data)
    start = (page - 1) * page_size
    end = start + page_size
    page_data = data[start:end]

    return ResultsResponse(
        page=page,
        page_size=page_size,
        total=total,
        results=page_data,
    )

@app.get("/summary")
def get_summary(
    region: Optional[str] = Query(default=None),
    store_id: Optional[str] = Query(default=None),
    start_date: Optional[str] = Query(default=None),
    end_date: Optional[str] = Query(default=None),
):
    data = apply_filters(load_data(), region, store_id, start_date, end_date)

    if not data:
        return {
            "total": 0,
            "delta": {"min": None, "max": None, "avg": None},
            "uncertain_rate": 0,
            "regions": [],
        }

    deltas = [r["observed_revenue"] - r["baseline_revenue"] for r in data]

    uncertain_count = sum(
        1 for r in data if r["ci_lower"] < r["baseline_revenue"] < r["ci_upper"]
    )

    region_counts = {}
    for r in data:
        region_counts[r["region"]] = region_counts.get(r["region"], 0) + 1

    return {
        "total": len(data),
        "delta": {
            "min": round(min(deltas), 2),
            "max": round(max(deltas), 2),
            "avg": round(sum(deltas) / len(deltas), 2),
        },
        "uncertain_rate": round(uncertain_count / len(data), 4),
        "regions": [
            {"region": region, "count": count}
            for region, count in sorted(region_counts.items())
        ],
    }