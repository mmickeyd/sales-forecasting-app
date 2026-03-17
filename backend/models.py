from pydantic import BaseModel
from typing import Optional

class StoreResult(BaseModel):
    store_id: str
    region: str
    date: str
    baseline_revenue: float
    observed_revenue: float
    delta: float
    ci_lower: float
    ci_upper: float
    transactions: Optional[int] = None
    notes: Optional[str] = None

class ResultsResponse(BaseModel):
    page: int
    page_size: int
    total: int
    results: list[StoreResult]