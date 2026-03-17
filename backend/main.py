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
):
    data = load_data()

    # Apply filters
    if region:
        data = [r for r in data if r["region"].lower() == region.lower()]
    if store_id:
        data = [r for r in data if r["store_id"].lower() == store_id.lower()]
    if start_date:
        data = [r for r in data if r["date"] >= start_date]
    if end_date:
        data = [r for r in data if r["date"] <= end_date]

    # Pagination
    total = len(data)
    start = (page - 1) * page_size
    end = start + page_size
    page_data = data[start:end]

    # Compute delta since it's not in the raw data
    for row in page_data:
        row["delta"] = row["observed_revenue"] - row["baseline_revenue"]

    return ResultsResponse(
        page=page,
        page_size=page_size,
        total=total,
        results=page_data,
    )