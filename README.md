# Customer Behavior — BFSI Analytics Platform

A full-stack analytics dashboard built with **FastAPI** (Python) and **React + Tailwind + Recharts**.

---

## Project Structure

```
customer_behavior/
├── backend/
│   ├── data/
│   │   ├── Indian_Consumer_Behavior_Transformed.csv      ← 100K rows
│   │   └── Updated_BFSI_Consumer_Behavior_Transformed.csv ← 5K rows
│   ├── main.py            ← FastAPI app (all endpoints)
│   ├── requirements.txt
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.jsx          ← Main dashboard view
    │   │   ├── Sidebar.jsx            ← Filter panel
    │   │   ├── KpiCard.jsx
    │   │   ├── RevenueBarChart.jsx    ← Bar: Revenue by Category
    │   │   ├── AccountTypePieChart.jsx ← Pie: Account Type distribution
    │   │   ├── SeasonLineChart.jsx    ← Line: Trends by Season
    │   │   ├── PaymentBarChart.jsx    ← Bar: Payment Method split
    │   │   ├── TopCitiesChart.jsx     ← Custom: Top 10 Cities
    │   │   ├── AgeDistributionChart.jsx ← Histogram: Age brackets
    │   │   ├── RiskRevenueChart.jsx   ← Area: Risk vs Revenue
    │   │   ├── LoadingSkeleton.jsx    ← Pulse skeleton loader
    │   │   └── chartConfig.js         ← Shared colours/formatters
    │   ├── hooks/
    │   │   └── useAnalytics.js        ← Data fetching + AbortController
    │   ├── App.jsx                    ← Root component
    │   ├── main.jsx
    │   └── index.css                  ← Tailwind + custom layers
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── .env
```

---

## Datasets

| File | Rows | Source |
|------|------|--------|
| `Indian_Consumer_Behavior_Transformed.csv` | 100,000 | Fashion/apparel — 132 Indian cities, 34 states |
| `Updated_BFSI_Consumer_Behavior_Transformed.csv` | 5,000 | BFSI — Books, Electronics, Furniture, Snacks |

Both files share the same 25-column schema. On the **first run** the backend merges them,
converts to Parquet (`data/master_data.parquet`, ~3 MB vs ~17 MB CSV), and caches it.
Every subsequent start loads from Parquet — **≈10× faster startup**.

---

## Backend Setup

```bash
cd backend

# 1. Create virtual environment
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start the API server
uvicorn main:app --reload --port 8000
```

The server logs startup progress:
```
INFO  Loading master dataset from Parquet cache …
INFO  Loaded 105000 rows from Parquet.
INFO  Filter options ready — 132 cities, 8 categories, 41 items.
INFO  Uvicorn running on http://127.0.0.1:8000
```

### API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Returns row count + ok status |
| GET | `/filters` | Returns all unique dropdown values |
| POST | `/analyze` | Filtered analytics (KPIs + 7 chart datasets) |

**POST `/analyze` request body:**
```json
{
  "city":          "Mumbai",
  "category":      "Electronics",
  "item":          null,
  "paymentMethod": "UPI",
  "dataset":       null
}
```
All fields optional — `null` or `"All"` means no filter on that dimension.

**Response shape:**
```json
{
  "kpis": {
    "totalRevenueINR":    123456789.0,
    "totalTransactions":  4201,
    "avgCreditScore":     574.3,
    "avgRiskScore":       49.1,
    "returnRatePct":      10.5,
    "avgReviewRating":    3.76,
    "discountUsagePct":   43.0,
    "subscriptionPct":    27.1
  },
  "revenueByCategory":     [{"name": "Electronics", "value": 4699611724}],
  "accountTypeDistrib":    [{"name": "Digital Wallet", "value": 33488}],
  "purchaseTrendBySeason": [{"season": "Spring", "Consumer": 19174..., "BFSI": 742...}],
  "paymentMethodSplit":    [{"name": "Cash", "value": 33842}],
  "topCities":             [{"name": "Ahmedabad", "value": 249871234}],
  "ageDistribution":       [{"name": "26-35", "value": 28301}],
  "riskVsReturn":          [{"name": "0-20", "value": 1234567}],
  "filteredRowCount":      4201
}
```

---

## Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Set API URL (edit .env if backend runs on a different port)
# VITE_API_URL=http://localhost:8000

# 3. Start dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## How Recharts Memory Leaks Are Prevented

Previous prototypes crashed because Recharts `ResizeObserver` instances
were not cleaned up when filters changed, causing memory to grow unboundedly.

**Permanent fix (no workaround — structural solution):**

Every chart component receives a `chartKey` prop:
```jsx
const chartKey = useMemo(() => JSON.stringify(filters), [filters]);

<RevenueBarChart chartKey={chartKey + "-rev"} data={...} />
```

The `chartKey` is passed as React's `key` prop to `ResponsiveContainer`
inside each chart. When `key` changes, React **fully unmounts then remounts**
the component — this forces Recharts to destroy its `ResizeObserver`,
SVG elements, and internal state before creating new ones.
No `useEffect` cleanup hacks needed. The lifecycle is handled by React itself.

Additionally, all API requests use `AbortController` in `useAnalytics.js`:
```js
useEffect(() => {
  const controller = new AbortController();
  fetchData(controller.signal);
  return () => controller.abort(); // cancel stale in-flight request
}, [fetchData]);
```

---

## Production Deployment

### Backend — Railway / Render / Fly.io

```bash
# Procfile (Railway)
web: uvicorn main:app --host 0.0.0.0 --port $PORT
```

Update CORS in `main.py`:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-app.vercel.app"],
    ...
)
```

### Frontend — Vercel

```bash
# vercel.json (in /frontend)
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite"
}
```

Set environment variable in Vercel dashboard:
```
VITE_API_URL = https://your-api.railway.app
```

---

## Available Filters

| Filter | Options |
|--------|---------|
| Data Source | Consumer, BFSI |
| Category | Accessories, Books, Clothing, Electronics, Footwear, Furniture, Outerwear, Snacks |
| Item Purchased | 41 items (dynamically narrowed by category) |
| City | 132 Indian cities |
| Payment Method | Cash, Credit Card, Debit Card, UPI |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | FastAPI 0.115 |
| Data | Pandas 2.2 + PyArrow (Parquet) |
| Validation | Pydantic v2 |
| Frontend framework | React 18 |
| Build tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| Charts | Recharts 2.12 |
| HTTP client | Axios |
| Icons | Lucide React |
