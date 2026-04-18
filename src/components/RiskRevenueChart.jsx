/**
 * RiskRevenueChart.jsx
 * Area chart — Revenue by Transaction Risk Score bucket.
 * Helps analysts spot whether high-risk transactions concentrate in higher
 * or lower revenue bands.
 */

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { TOOLTIP_STYLE, AXIS_TICK_STYLE, fmtINR, COLORS } from "./chartConfig";

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2">
      <p className="text-white/60 text-xs mb-1">Risk Score {label}</p>
      <p className="font-bold" style={{ color: COLORS.warning }}>
        {fmtINR(payload[0].value)}
      </p>
    </div>
  );
}

export default function RiskRevenueChart({ data, chartKey }) {
  if (!data?.length) return <EmptyState />;

  return (
    <ResponsiveContainer key={chartKey} width="100%" height={200}>
      <AreaChart
        data={data}
        margin={{ top: 4, right: 4, left: 8, bottom: 4 }}
      >
        <defs>
          <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={COLORS.warning} stopOpacity={0.35} />
            <stop offset="100%" stopColor={COLORS.warning} stopOpacity={0.02} />
          </linearGradient>
        </defs>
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
          label={{
            value: "Risk bucket",
            position: "insideBottom",
            offset: -2,
            fill: "#46526a",
            fontSize: 9,
            fontFamily: "'JetBrains Mono'",
          }}
        />
        <YAxis
          tickFormatter={fmtINR}
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
          width={58}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="value"
          stroke={COLORS.warning}
          strokeWidth={2}
          fill="url(#riskGrad)"
          dot={{ r: 3, fill: COLORS.warning, strokeWidth: 0 }}
          activeDot={{ r: 5, strokeWidth: 0 }}
        />
      </AreaChart>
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
