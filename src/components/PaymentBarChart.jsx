/**
 * PaymentBarChart.jsx
 * Horizontal bar chart — Payment Method transaction counts.
 * Horizontal orientation keeps payment labels readable without rotation.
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
import { PALETTE, TOOLTIP_STYLE, AXIS_TICK_STYLE, fmtCount } from "./chartConfig";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2">
      <p className="text-white/60 text-xs mb-1">{label}</p>
      <p className="font-bold" style={{ color: payload[0].fill }}>
        {fmtCount(payload[0].value)} transactions
      </p>
    </div>
  );
}

export default function PaymentBarChart({ data, chartKey }) {
  if (!data?.length) return <EmptyState />;

  return (
    <ResponsiveContainer key={chartKey} width="100%" height={200}>
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
        barCategoryGap="28%"
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="rgba(255,255,255,0.05)"
          horizontal={false}
        />
        <XAxis
          type="number"
          tickFormatter={fmtCount}
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
          width={88}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={22}>
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Bar>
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
