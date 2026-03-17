# Revenue Explorer

A full stack application for exploring daily revenue performance across stores.
Built with FastAPI (Python) and Vue 3 + TypeScript (Vite + Pinia + Tailwind CSS + Chart.js).

---

## Prerequisites

- Python 3.9+
- Node.js 18+
- npm 9+

---

## Project Structure

```
revenue-explorer/
├── backend/          # FastAPI Python API
│   ├── main.py       # App entry point, all endpoints
│   ├── models.py     # Pydantic models
│   ├── data.py       # Data loading
│   └── data/
│       └── results.json
├── frontend/         # Vue 3 + TypeScript app
│   └── src/
│       ├── api/          # HTTP fetch functions
│       ├── components/   # Vue components
│       ├── stores/       # Pinia state stores
│       └── types/        # Shared TypeScript types
└── README.md
```

---

## Running the Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

## Data File

The dataset `backend/data/results.json` is not included in this repository
due to file size. Place the provided `store_revenue.json` file at:

```
backend/data/results.json
```

The backend will not start without this file present.

## API Documentation

FastAPI generates interactive API documentation automatically.

Once the backend is running, visit:

| URL                           | Description                                                                 |
| ----------------------------- | --------------------------------------------------------------------------- |
| `http://localhost:8000/docs`  | Swagger UI — interactive, lets you execute requests directly in the browser |
| `http://localhost:8000/redoc` | ReDoc — clean read-only documentation                                       |

Both update automatically as endpoints change — no manual maintenance required.

### Endpoints

| Method | Path       | Description                          |
| ------ | ---------- | ------------------------------------ |
| GET    | `/health`  | Health check                         |
| GET    | `/results` | Paginated store results with filters |
| GET    | `/summary` | Aggregate stats for current filters  |

### Query Parameters (`/results` and `/summary`)

| Param        | Type   | Description                              |
| ------------ | ------ | ---------------------------------------- |
| `region`     | string | Filter by region name                    |
| `store_id`   | string | Filter by store ID                       |
| `start_date` | string | Filter from date (YYYY-MM-DD)            |
| `end_date`   | string | Filter to date (YYYY-MM-DD)              |
| `page`       | int    | Page number (default: 1)                 |
| `page_size`  | int    | Results per page (default: 25, max: 200) |

---

## Running the Frontend

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

The app will be available at `http://localhost:5173`.

> Note: `--legacy-peer-deps` is required because `@tailwindcss/vite` has not yet
> updated its peer dependency range to include Vite 8, which this project uses.
> This is a known upstream timing issue and does not affect functionality.

---

## Running Tests

### Backend

```bash
cd backend
source venv/bin/activate   # Windows: venv\Scripts\activate
pytest tests/ -v
```

### Frontend

```bash
cd frontend
npx vitest run
```

To run frontend tests in watch mode during development:

```bash
npx vitest
```

### What's covered

**Backend (pytest)**

- `/health` endpoint returns correct shape
- `/results` default pagination, page/page_size params
- `/results` filtering by region, store_id, and date range
- `/results` delta computed correctly from observed and baseline revenue
- `/results` rejects page_size over 200 with a 422
- `/summary` returns correct shape and handles empty results
- `/summary` uncertain_rate is always between 0 and 1

**Frontend (Vitest)**

- `formatCurrency` — positive, negative, zero, null, undefined
- `formatDelta` — positive sign prefix, negative sign prefix, null
- `isUncertain` — baseline inside CI, outside CI, on boundary, null values
- `filtersStore` — initialization, setFilters partial update, resetFilters
- `ResultsTable` — renders correct row count, uncertain badge, confident
  badge, empty state, error state

---

## Features

- Filter by region, store ID, and date range
- Paginated results table with loading, empty, and error states
- Uncertainty indicator — rows where the confidence interval crosses zero
  are highlighted and badged
- Revenue and delta formatted as currency with sign (`+$320.12` / `-$50.00`)
- Average delta over time line chart, reactive to active filters
- Summary stats (total rows, avg/min/max delta, uncertain rate, region breakdown)

---

## Design Decisions & Tradeoffs

**Delta computed server-side**
The source dataset does not include a `delta` field. It is computed as
`observed_revenue - baseline_revenue` in the API so clients never need to
derive it themselves.

**Filter logic extracted into `apply_filters`**
Both `/results` and `/summary` share identical filter logic. Extracting it
into a helper means adding a new filter param requires one change, not two.

**Pinia store separation**
Filter state (`filtersStore`) is separated from server state (`resultsStore`).
This means resetting filters does not blow away fetched results prematurely,
and multiple components can read loading/error state without prop drilling.

**Chart reflects current page**
The chart aggregates delta by date across the current page of results, not the
full dataset. A more complete solution would have a dedicated endpoint returning
pre-aggregated time series data independent of pagination.

**Date filtering via string comparison**
Works correctly because dates are in `YYYY-MM-DD` ISO format, where
lexicographic order matches chronological order. This would break with other
date formats.

**`load_data()` called per request**
For this scope, reading from the JSON file on each request is acceptable.
In production this would be cached in memory on startup, or replaced with
a database query.

---

**Docker / Postgres not implemented**
The nice-to-have spec includes a Docker + Postgres setup. I made a deliberate
decision to skip it for the following reasons:

- The dataset is static and read-only — there are no writes, no concurrent
  users, and no relational queries that would benefit from a database
- The dataset is small enough to load into memory instantly with no
  perceptible performance difference vs a DB query
- Adding Postgres would introduce infrastructure complexity (container
  networking, seed scripts, health checks, migration order) with no
  functional gain for this use case

The `data.py` module is intentionally isolated as the single data access
layer. Swapping it from JSON to a Postgres connection would be a one-file
change — the rest of the application wouldn't need to know. This is the
same separation of concerns you'd want before introducing a real database.

## What I Would Add With More Time

- Docker + docker-compose with a Postgres container seeded from the dataset
- Auto-generated TypeScript types from the FastAPI OpenAPI schema

---
