/**
 * RevenueBarChart.jsx
 * Vertical bar chart — Revenue by Category (INR).
 * Uses Recharts ResponsiveContainer so it resizes with its parent.
 * The `key` prop on ResponsiveContainer is set by the parent (Dashboard) and
 * changes when filters change, ensuring Recharts fully remounts and disposes
 * of its previous SVG/canvas resources — permanently preventing memory leaks.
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
  Cell,
} from "recharts";
import { PALETTE, TOOLTIP_STYLE, AXIS_TICK_STYLE, fmtINR } from "./chartConfig";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2">
      <p className="text-white/60 text-xs mb-1">{label}</p>
      <p className="text-accent font-bold">{fmtINR(payload[0].value)}</p>
    </div>
  );
}

export default function RevenueBarChart({ data, chartKey }) {
  if (!data?.length) return <EmptyState />;

  return (
    <ResponsiveContainer key={chartKey} width="100%" height={240}>
      <BarChart
        data={data}
        margin={{ top: 4, right: 4, left: 8, bottom: 24 }}
        barCategoryGap="32%"
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.05)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ ...AXIS_TICK_STYLE, fontSize: 9 }}
          axisLine={false}
          tickLine={false}
          angle={-30}
          textAnchor="end"
          interval={0}
          dy={6}
        />
        <YAxis
          tickFormatter={fmtINR}
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
          width={58}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={48}>
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-60 text-white/20 text-sm font-mono">
      No data
    </div>
  );
}
