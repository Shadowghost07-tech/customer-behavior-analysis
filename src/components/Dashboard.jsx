/**
 * Dashboard.jsx
 * Main analytics view. Renders:
 *   • 8 KPI cards
 *   • Revenue by Category (bar)
 *   • Account Type distribution (pie/donut)
 *   • Purchase Trend by Season (multi-series line)
 *   • Payment Method split (horizontal bar)
 *   • Top 10 Cities by Revenue (custom progress bars)
 *   • Age Distribution (histogram)
 *   • Risk Score vs Revenue (area)
 *
 * Memory-leak prevention strategy
 * ─────────────────────────────────
 * Every Recharts chart receives a `chartKey` prop derived from the current
 * filter state. When filters change, `chartKey` changes, which causes React
 * to fully unmount and remount the chart component (including its
 * ResponsiveContainer). This forces Recharts to destroy its ResizeObserver
 * and SVG elements, releasing all memory before the new chart mounts.
 * This is the permanent, library-agnostic fix for Recharts memory leaks.
 */

import React, { useMemo } from "react";
import {
  TrendingUp, CreditCard, AlertTriangle, Star,
  RotateCcw, Tag, Users, Layers,
} from "lucide-react";

import KpiCard            from "./KpiCard";
import RevenueBarChart    from "./RevenueBarChart";
import AccountTypePieChart from "./AccountTypePieChart";
import SeasonLineChart    from "./SeasonLineChart";
import PaymentBarChart    from "./PaymentBarChart";
import TopCitiesChart     from "./TopCitiesChart";
import AgeDistributionChart from "./AgeDistributionChart";
import RiskRevenueChart   from "./RiskRevenueChart";
import LoadingSkeleton    from "./LoadingSkeleton";
import { fmtINR, fmtPct, fmtCount, COLORS } from "./chartConfig";

// ── Panel wrapper ─────────────────────────────────────────────────────────────
function Panel({ title, subtitle, children, className = "" }) {
  return (
    <div className={`glass-card p-5 flex flex-col gap-4 ${className}`}>
      <div>
        <h3 className="text-sm font-bold text-white/80 leading-none">{title}</h3>
        {subtitle && (
          <p className="text-[10px] font-mono text-white/25 mt-1 uppercase tracking-widest">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

// ── Error banner ──────────────────────────────────────────────────────────────
function ErrorBanner({ message }) {
  return (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="glass-card p-6 max-w-sm text-center border-danger/30">
        <AlertTriangle size={28} className="text-danger mx-auto mb-3" />
        <p className="text-sm text-white/70 font-mono">{message}</p>
        <p className="text-xs text-white/30 mt-2">
          Ensure the FastAPI server is running on port 8000.
        </p>
      </div>
    </div>
  );
}

// ── Main Dashboard ────────────────────────────────────────────────────────────
export default function Dashboard({ data, loading, error, filters }) {
  /**
   * chartKey — changes every time filters change.
   * Passing this as `key` to each Recharts ResponsiveContainer forces a full
   * remount, cleanly disposing of all Recharts ResizeObserver instances and
   * SVG nodes. This is the permanent fix for the memory-leak crash.
   */
  const chartKey = useMemo(
    () => JSON.stringify(filters),
    [filters]
  );

  if (loading) return <LoadingSkeleton />;
  if (error)   return <ErrorBanner message={error} />;
  if (!data)   return null;

  const { kpis } = data;

  // ── KPI definitions ─────────────────────────────────────────────────────────
  const kpiCards = [
    {
      label:       "Total Revenue (INR)",
      value:       fmtINR(kpis.totalRevenueINR),
      sub:         `${fmtCount(kpis.totalTransactions)} transactions`,
      icon:        <TrendingUp size={16} />,
      accentColor: COLORS.accent,
    },
    {
      label:       "Avg. Credit Score",
      value:       kpis.avgCreditScore.toFixed(0),
      sub:         "300 – 850 range",
      icon:        <CreditCard size={16} />,
      accentColor: COLORS.info,
    },
    {
      label:       "Return Rate",
      value:       fmtPct(kpis.returnRatePct),
      sub:         "Returned / total orders",
      icon:        <RotateCcw size={16} />,
      accentColor: kpis.returnRatePct > 15 ? COLORS.danger : COLORS.warning,
    },
    {
      label:       "Avg. Review Rating",
      value:       kpis.avgReviewRating.toFixed(2),
      sub:         "out of 5.00",
      icon:        <Star size={16} />,
      accentColor: COLORS.warning,
    },
    {
      label:       "Avg. Risk Score",
      value:       kpis.avgRiskScore.toFixed(1),
      sub:         "0 – 100 scale",
      icon:        <AlertTriangle size={16} />,
      accentColor: kpis.avgRiskScore > 60 ? COLORS.danger : COLORS.purple,
    },
    {
      label:       "Discount Usage",
      value:       fmtPct(kpis.discountUsagePct),
      sub:         "Discount applied",
      icon:        <Tag size={16} />,
      accentColor: COLORS.purple,
    },
    {
      label:       "Subscription Rate",
      value:       fmtPct(kpis.subscriptionPct),
      sub:         "Active subscribers",
      icon:        <Users size={16} />,
      accentColor: COLORS.teal || COLORS.accent,
    },
    {
      label:       "Total Transactions",
      value:       fmtCount(kpis.totalTransactions),
      sub:         "Filtered records",
      icon:        <Layers size={16} />,
      accentColor: COLORS.info,
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin">

      {/* ── KPI Strip ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <KpiCard key={card.label} {...card} />
        ))}
      </div>

      {/* ── Row 1: Revenue bar (2/3) + Account Pie (1/3) ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel
          title="Revenue by Category"
          subtitle="Purchase Amount (INR)"
          className="lg:col-span-2"
        >
          <RevenueBarChart
            data={data.revenueByCategory}
            chartKey={chartKey + "-rev"}
          />
        </Panel>

        <Panel title="Account Type" subtitle="Distribution">
          <AccountTypePieChart
            data={data.accountTypeDistrib}
            chartKey={chartKey + "-acc"}
          />
        </Panel>
      </div>

      {/* ── Row 2: Season line (2/3) + Payment bar (1/3) ─────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Panel
          title="Purchase Trends by Season"
          subtitle="INR revenue — Consumer vs BFSI"
          className="lg:col-span-2"
        >
          <SeasonLineChart
            data={data.purchaseTrendBySeason}
            chartKey={chartKey + "-season"}
          />
        </Panel>

        <Panel title="Payment Methods" subtitle="Transaction count">
          <PaymentBarChart
            data={data.paymentMethodSplit}
            chartKey={chartKey + "-pay"}
          />
        </Panel>
      </div>

      {/* ── Row 3: Top Cities (1/2) + Age histogram (1/2) ────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Panel title="Top 10 Cities by Revenue" subtitle="INR">
          <TopCitiesChart data={data.topCities} />
        </Panel>

        <Panel title="Age Distribution" subtitle="Customer count by bracket">
          <AgeDistributionChart
            data={data.ageDistribution}
            chartKey={chartKey + "-age"}
          />
        </Panel>
      </div>

      {/* ── Row 4: Risk–Revenue area ──────────────────────────────────────── */}
      <Panel
        title="Revenue vs Transaction Risk Score"
        subtitle="Revenue (INR) bucketed by risk band — higher risk ≠ lower spend"
      >
        <RiskRevenueChart
          data={data.riskVsReturn}
          chartKey={chartKey + "-risk"}
        />
      </Panel>

    </div>
  );
}
