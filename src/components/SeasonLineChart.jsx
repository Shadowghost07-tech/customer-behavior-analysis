/**
 * SeasonLineChart.jsx
 * Multi-series line chart — Purchase trends by Season.
 * One line per dataset_source (Consumer, BFSI).
 * Smooth curves via type="monotone".
 */

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { TOOLTIP_STYLE, AXIS_TICK_STYLE, fmtINR, COLORS } from "./chartConfig";

const LINE_COLORS = {
  Consumer: COLORS.accent,
  BFSI:     COLORS.info,
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2.5 min-w-[160px]">
      <p className="text-white/50 text-xs mb-2 uppercase tracking-widest font-mono">
        {label}
      </p>
      {payload.map((p) => (
        <div key={p.dataKey} className="flex justify-between gap-4 text-xs mb-1">
          <span style={{ color: p.color }}>{p.dataKey}</span>
          <span className="font-bold" style={{ color: p.color }}>
            {fmtINR(p.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function CustomLegend({ payload }) {
  return (
    <div className="flex items-center justify-center gap-5 mt-1">
      {payload.map((p) => (
        <div key={p.value} className="flex items-center gap-1.5 text-xs font-mono">
          <span
            className="w-6 h-0.5 rounded-full inline-block"
            style={{ background: p.color }}
          />
          <span className="text-white/40">{p.value}</span>
        </div>
      ))}
    </div>
  );
}

export default function SeasonLineChart({ data, chartKey }) {
  if (!data?.length) return <EmptyState />;

  // Determine which series keys exist (Consumer, BFSI, or both)
  const seriesKeys = Object.keys(data[0]).filter((k) => k !== "season");

  // Transform: backend returns { season, Consumer, BFSI }
  const chartData = data.map((d) => ({ ...d, name: d.season }));

  return (
    <ResponsiveContainer key={chartKey} width="100%" height={240}>
      <LineChart
        data={chartData}
        margin={{ top: 4, right: 8, left: 8, bottom: 4 }}
      >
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
          tickFormatter={fmtINR}
          tick={AXIS_TICK_STYLE}
          axisLine={false}
          tickLine={false}
          width={62}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend content={<CustomLegend />} />
        {seriesKeys.map((key) => (
          <Line
            key={key}
            type="monotone"
            dataKey={key}
            stroke={LINE_COLORS[key] || "#ffffff"}
            strokeWidth={2.5}
            dot={{ r: 4, fill: LINE_COLORS[key] || "#ffffff", strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        ))}
      </LineChart>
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
