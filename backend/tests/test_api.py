import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"ok": True}


def test_results_returns_default_pagination():
    response = client.get("/results")
    assert response.status_code == 200
    data = response.json()
    assert data["page"] == 1
    assert data["page_size"] == 25
    assert "total" in data
    assert isinstance(data["results"], list)
    assert len(data["results"]) <= 25


def test_results_pagination():
    response = client.get("/results?page=2&page_size=10")
    assert response.status_code == 200
    data = response.json()
    assert data["page"] == 2
    assert data["page_size"] == 10
    assert len(data["results"]) <= 10


def test_results_filter_by_region():
    response = client.get("/results?region=West")
    assert response.status_code == 200
    data = response.json()
    for row in data["results"]:
        assert row["region"].lower() == "west"


def test_results_filter_by_store_id():
    response = client.get("/results?store_id=store_01")
    assert response.status_code == 200
    data = response.json()
    for row in data["results"]:
        assert row["store_id"].lower() == "store_01"


def test_results_date_range():
    response = client.get("/results?start_date=2024-01-01&end_date=2024-01-31")
    assert response.status_code == 200
    data = response.json()
    for row in data["results"]:
        assert row["date"] >= "2024-01-01"
        assert row["date"] <= "2024-01-31"


def test_results_delta_is_computed():
    response = client.get("/results?page_size=5")
    assert response.status_code == 200
    for row in response.json()["results"]:
        expected_delta = row["observed_revenue"] - row["baseline_revenue"]
        assert abs(row["delta"] - expected_delta) < 0.01


def test_results_page_size_max():
    response = client.get("/results?page_size=999")
    assert response.status_code == 422  # FastAPI validation error


def test_summary_returns_expected_shape():
    response = client.get("/summary")
    assert response.status_code == 200
    data = response.json()
    assert "total" in data
    assert "delta" in data
    assert "uncertain_rate" in data
    assert "regions" in data
    assert "min" in data["delta"]
    assert "max" in data["delta"]
    assert "avg" in data["delta"]


def test_summary_filter_by_region():
    response = client.get("/summary?region=West")
    assert response.status_code == 200
    data = response.json()
    for r in data["regions"]:
        assert r["region"] == "West"


def test_summary_uncertain_rate_between_0_and_1():
    response = client.get("/summary")
    data = response.json()
    assert 0 <= data["uncertain_rate"] <= 1


def test_summary_empty_result():
    response = client.get("/summary?store_id=nonexistent_store")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 0
    assert data["regions"] == []
    assert data["delta"]["min"] is None