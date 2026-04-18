"""
BehaviorIQ — BFSI Analytics Platform
FastAPI backend: loads both CSVs once at startup (converted to Parquet for 10x speed),
serves filtered analytics via POST /analyze and filter options via GET /filters.
"""

from __future__ import annotations

import os
import logging
from pathlib import Path
from typing import Optional

import pandas as pd
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import jwt
from datetime import datetime, timedelta, timezone

# ─────────────────────────────────────────────────────────────────────────────
# Logging
# ─────────────────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
log = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────────────────────
# Paths
# ─────────────────────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).parent
DATA_DIR = BASE_DIR / "data"

CSV_CONSUMER = DATA_DIR / "Indian_Consumer_Behavior_Transformed.csv"
CSV_BFSI     = DATA_DIR / "Updated_BFSI_Consumer_Behavior_Transformed.csv"
PARQUET_PATH = DATA_DIR / "master_data.parquet"

# ─────────────────────────────────────────────────────────────────────────────
# Data Loading — happens once at startup
# ─────────────────────────────────────────────────────────────────────────────
def build_master_dataframe() -> pd.DataFrame:
    """
    Load both CSVs, merge them, and cache as Parquet.
    On subsequent starts the Parquet is used (≈10× faster, ≈5× smaller).
    """
    if PARQUET_PATH.exists():
        log.info("Loading master dataset from Parquet cache …")
        df = pd.read_parquet(PARQUET_PATH)
        log.info("Loaded %d rows from Parquet.", len(df))
        return df

    log.info("Parquet not found — building from CSVs …")
    df1 = pd.read_csv(CSV_CONSUMER)
    df2 = pd.read_csv(CSV_BFSI)

    df1["dataset_source"] = "Consumer"
    df2["dataset_source"] = "BFSI"

    master = pd.concat([df1, df2], ignore_index=True)

    # Type safety: ensure numeric columns are numeric
    for col in ["Purchase Amount (INR)", "Purchase Amount (USD)", "Credit Score",
                "Transaction Risk Score", "Review Rating"]:
        master[col] = pd.to_numeric(master[col], errors="coerce")

    master["Returned Product"] = master["Returned Product"].str.strip()

    log.info("Merged %d rows. Saving Parquet cache …", len(master))
    master.to_parquet(PARQUET_PATH, index=False)
    log.info("Parquet saved at %s", PARQUET_PATH)
    return master


log.info("Starting BehaviorIQ backend …")
MASTER_DF: pd.DataFrame = build_master_dataframe()

# Pre-compute sorted unique values for filter dropdowns (done once at startup)
FILTER_OPTIONS: dict = {
    "cities":         sorted(MASTER_DF["City"].dropna().unique().tolist()),
    "categories":     sorted(MASTER_DF["Category"].dropna().unique().tolist()),
    "items":          sorted(MASTER_DF["Item Purchased"].dropna().unique().tolist()),
    "paymentMethods": sorted(MASTER_DF["Payment Method"].dropna().unique().tolist()),
    "datasets":       sorted(MASTER_DF["dataset_source"].dropna().unique().tolist()),
}
log.info(
    "Filter options ready — %d cities, %d categories, %d items.",
    len(FILTER_OPTIONS["cities"]),
    len(FILTER_OPTIONS["categories"]),
    len(FILTER_OPTIONS["items"]),
)

# ─────────────────────────────────────────────────────────────────────────────
# FastAPI App
# ─────────────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="BehaviorIQ BFSI Analytics API",
    version="1.0.0",
    description="Customer behaviour analytics for Indian Consumer & BFSI datasets.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # tighten to your Vercel URL in production
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────────────────────────────
# Security / JWT Authentication
# ─────────────────────────────────────────────────────────────────────────────
SECRET_KEY = "behavior_iq_super_secret_jwt_key_here"
ALGORITHM = "HS256"

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

def verify_token(token: str = Depends(oauth2_scheme)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        if not payload.get("sub"):
            raise HTTPException(status_code=401, detail="Invalid token")
        return payload["sub"]
    except Exception:
        raise HTTPException(status_code=401, detail="Not authorized", headers={"WWW-Authenticate": "Bearer"})

@app.post("/token")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    # Hardcoded single admin user for the demo
    if form_data.username != "admin" or form_data.password != "password123":
        raise HTTPException(status_code=401, detail="Incorrect credentials")
    
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    token = jwt.encode({"sub": form_data.username, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)
    return {"access_token": token, "token_type": "bearer"}

# ─────────────────────────────────────────────────────────────────────────────
# Request / Response schemas
# ─────────────────────────────────────────────────────────────────────────────
class FilterRequest(BaseModel):
    city:          Optional[str] = None
    category:      Optional[str] = None
    item:          Optional[str] = None
    paymentMethod: Optional[str] = None
    dataset:       Optional[str] = None   # "Consumer" | "BFSI" | None = both


class KpiCards(BaseModel):
    totalRevenueINR:    float
    totalTransactions:  int
    avgCreditScore:     float
    avgRiskScore:       float
    returnRatePct:      float
    avgReviewRating:    float
    discountUsagePct:   float
    subscriptionPct:    float


class ChartPoint(BaseModel):
    name:  str
    value: float


class GroupedBar(BaseModel):
    category: str
    Consumer: float
    BFSI:     float


class AnalyticsResponse(BaseModel):
    kpis:                  KpiCards
    revenueByCategory:     list[ChartPoint]       # bar chart
    accountTypeDistrib:    list[ChartPoint]        # pie chart
    purchaseTrendBySeason: list[dict]              # line chart (multi-series)
    paymentMethodSplit:    list[ChartPoint]        # bar chart
    topCities:             list[ChartPoint]        # horizontal bar
    ageDistribution:       list[ChartPoint]        # histogram bar
    riskVsReturn:          list[ChartPoint]        # scatter proxy
    filteredRowCount:      int

# ─────────────────────────────────────────────────────────────────────────────
# Helper: apply filters
# ─────────────────────────────────────────────────────────────────────────────
def apply_filters(req: FilterRequest) -> pd.DataFrame:
    df = MASTER_DF

    if req.city and req.city != "All":
        df = df[df["City"] == req.city]

    if req.category and req.category != "All":
        df = df[df["Category"] == req.category]

    if req.item and req.item != "All":
        df = df[df["Item Purchased"] == req.item]

    if req.paymentMethod and req.paymentMethod != "All":
        df = df[df["Payment Method"] == req.paymentMethod]

    if req.dataset and req.dataset != "All":
        df = df[df["dataset_source"] == req.dataset]

    return df

# ─────────────────────────────────────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────────────────────────────────────
@app.get("/health")
def health_check():
    return {"status": "ok", "total_rows": len(MASTER_DF)}


@app.get("/filters")
def get_filter_options(user: str = Depends(verify_token)):
    """Return all unique dropdown values so the frontend can populate selects."""
    return FILTER_OPTIONS


@app.post("/analyze", response_model=AnalyticsResponse)
def analyze(req: FilterRequest, user: str = Depends(verify_token)):
    df = apply_filters(req)

    if df.empty:
        raise HTTPException(
            status_code=404,
            detail="No records match the selected filters.",
        )

    n = len(df)

    # ── KPI Cards ────────────────────────────────────────────────────────────
    total_rev       = float(df["Purchase Amount (INR)"].sum())
    avg_credit      = float(df["Credit Score"].mean())
    avg_risk        = float(df["Transaction Risk Score"].mean())
    return_rate     = float((df["Returned Product"] == "Yes").sum() / n * 100)
    avg_rating      = float(df["Review Rating"].mean())
    discount_pct    = float((df["Discount Applied"] == "Yes").sum() / n * 100)
    sub_pct         = float((df["Subscription Status"] == "Yes").sum() / n * 100)

    kpis = KpiCards(
        totalRevenueINR   = round(total_rev,    2),
        totalTransactions = n,
        avgCreditScore    = round(avg_credit,   2),
        avgRiskScore      = round(avg_risk,     2),
        returnRatePct     = round(return_rate,  2),
        avgReviewRating   = round(avg_rating,   2),
        discountUsagePct  = round(discount_pct, 2),
        subscriptionPct   = round(sub_pct,      2),
    )

    # ── Bar Chart: Revenue by Category ───────────────────────────────────────
    rev_by_cat = (
        df.groupby("Category")["Purchase Amount (INR)"]
        .sum()
        .sort_values(ascending=False)
        .reset_index()
    )
    revenue_by_category = [
        ChartPoint(name=row["Category"], value=round(row["Purchase Amount (INR)"], 2))
        for _, row in rev_by_cat.iterrows()
    ]

    # ── Pie Chart: Account Type distribution ─────────────────────────────────
    acc_dist = df["Account Type"].value_counts().reset_index()
    acc_dist.columns = ["name", "value"]
    account_type_distrib = [
        ChartPoint(name=row["name"], value=int(row["value"]))
        for _, row in acc_dist.iterrows()
    ]

    # ── Line Chart: Purchase trend by Season (per dataset source) ─────────────
    season_order = ["Spring", "Summer", "Fall", "Winter"]
    season_group = (
        df.groupby(["Season", "dataset_source"])["Purchase Amount (INR)"]
        .sum()
        .reset_index()
    )
    season_pivot = season_group.pivot(
        index="Season", columns="dataset_source", values="Purchase Amount (INR)"
    ).fillna(0).reindex(season_order, fill_value=0)

    purchase_trend = []
    for season in season_order:
        row: dict = {"season": season}
        for src in season_pivot.columns:
            row[src] = round(float(season_pivot.loc[season, src]), 2)
        purchase_trend.append(row)

    # ── Bar Chart: Payment Method split ──────────────────────────────────────
    pay_split = df["Payment Method"].value_counts().reset_index()
    pay_split.columns = ["name", "value"]
    payment_method_split = [
        ChartPoint(name=row["name"], value=int(row["value"]))
        for _, row in pay_split.iterrows()
    ]

    # ── Horizontal Bar: Top 10 Cities by Revenue ─────────────────────────────
    top_cities_data = (
        df.groupby("City")["Purchase Amount (INR)"]
        .sum()
        .nlargest(10)
        .reset_index()
    )
    top_cities = [
        ChartPoint(name=row["City"], value=round(row["Purchase Amount (INR)"], 2))
        for _, row in top_cities_data.iterrows()
    ]

    # ── Bar Chart: Age Distribution (bins) ────────────────────────────────────
    age_bins   = [18, 26, 36, 46, 56, 70]
    age_labels = ["18-25", "26-35", "36-45", "46-55", "56-69"]
    df_age = df.copy()
    df_age["age_bracket"] = pd.cut(
        df_age["Age"], bins=age_bins, labels=age_labels, right=False
    )
    age_dist = (
        df_age["age_bracket"]
        .value_counts()
        .sort_index()
        .reset_index()
    )
    age_dist.columns = ["name", "value"]
    age_distribution = [
        ChartPoint(name=str(row["name"]), value=int(row["value"]))
        for _, row in age_dist.iterrows()
    ]

    # ── Risk Score Buckets (proxy for scatter) ────────────────────────────────
    risk_bins   = [0, 20, 40, 60, 80, 101]
    risk_labels = ["0-20", "21-40", "41-60", "61-80", "81-100"]
    df_risk = df.copy()
    df_risk["risk_bucket"] = pd.cut(
        df_risk["Transaction Risk Score"],
        bins=risk_bins, labels=risk_labels, right=False
    )
    risk_group = (
        df_risk.groupby("risk_bucket")["Purchase Amount (INR)"]
        .sum()
        .reset_index()
    )
    risk_vs_return = [
        ChartPoint(name=str(row["risk_bucket"]), value=round(row["Purchase Amount (INR)"], 2))
        for _, row in risk_group.iterrows()
    ]

    return AnalyticsResponse(
        kpis                  = kpis,
        revenueByCategory     = revenue_by_category,
        accountTypeDistrib    = account_type_distrib,
        purchaseTrendBySeason = purchase_trend,
        paymentMethodSplit    = payment_method_split,
        topCities             = top_cities,
        ageDistribution       = age_distribution,
        riskVsReturn          = risk_vs_return,
        filteredRowCount      = n,
    )
