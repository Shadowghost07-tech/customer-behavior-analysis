/**
 * AccountTypePieChart.jsx
 * Donut / Pie chart — Account Type distribution.
 * Custom legend below the chart shows exact counts and percentages.
 */

import React, { useState } from "react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Sector,
} from "recharts";
import { PALETTE, TOOLTIP_STYLE, fmtCount } from "./chartConfig";

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0].payload;
  return (
    <div style={TOOLTIP_STYLE} className="px-3 py-2">
      <p className="text-white/60 text-xs mb-1">{name}</p>
      <p className="font-bold" style={{ color: payload[0].payload.fill }}>
        {fmtCount(value)} transactions
      </p>
    </div>
  );
}

function ActiveShape(props) {
  const {
    cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent,
  } = props;
  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" fill="#e6eaf2" fontSize={13} fontWeight={700}>
        {payload.name}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" fill="#46526a" fontSize={11} fontFamily="'JetBrains Mono'">
        {`${(percent * 100).toFixed(1)}%`}
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 6}
              startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 10} outerRadius={outerRadius + 12}
              startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  );
}

export default function AccountTypePieChart({ data, chartKey }) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!data?.length) return <EmptyState />;

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex flex-col gap-4">
      <ResponsiveContainer key={chartKey} width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={88}
            dataKey="value"
            nameKey="name"
            activeIndex={activeIndex}
            activeShape={<ActiveShape />}
            onMouseEnter={(_, i) => setActiveIndex(i)}
          >
            {data.map((_, i) => (
              <Cell
                key={i}
                fill={PALETTE[i % PALETTE.length]}
                stroke="transparent"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex flex-col gap-2 px-1">
        {data.map((d, i) => (
          <div
            key={d.name}
            className="flex items-center justify-between cursor-pointer"
            onMouseEnter={() => setActiveIndex(i)}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: PALETTE[i % PALETTE.length] }}
              />
              <span className="text-xs text-white/60 truncate">{d.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-white/40">
                {fmtCount(d.value)}
              </span>
              <span
                className="text-xs font-mono font-bold w-12 text-right"
                style={{ color: PALETTE[i % PALETTE.length] }}
              >
                {total > 0 ? `${((d.value / total) * 100).toFixed(1)}%` : "—"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-60 text-white/20 text-sm font-mono">
      No data
    </div>
  );
}
