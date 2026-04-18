/**
 * AgeDistributionChart.jsx
 * Histogram (bar chart) — customer count by age bracket.
 * Gradient fill gives a polished look without needing additional libraries.
 */

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { TOOLTIP_STYLE, AXIS_TICK_STYLE, fmtCount, COLORS } from "./chartConfig";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2">
      <p className="text-white/60 text-xs mb-1">Age {label}</p>
      <p className="text-accent font-bold">{fmtCount(payload[0].value)} customers</p>
    </div>
  );
}

export default function AgeDistributionChart({ data, chartKey }) {
  if (!data?.length) return <EmptyState />;

  return (
    <ResponsiveContainer key={chartKey} width="100%" height={200}>
      <BarChart
        data={data}
        margin={{ top: 4, right: 4, left: 4, bottom: 4 }}
        barCategoryGap="20%"
      >
        <defs>
          <linearGradient id="ageGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.purple} stopOpacity={0.9} />
            <stop offset="100%" stopColor={COLORS.purple} stopOpacity={0.3} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.05)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tickFormatter={fmtCount}
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
          width={52}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="value" fill="url(#ageGrad)" radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-48 text-white/20 text-sm font-mono">
      No data
    </div>
  );
}
