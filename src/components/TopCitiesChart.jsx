/**
 * TopCitiesChart.jsx
 * Horizontal bar chart — Top 10 cities by revenue (INR).
 * Custom progress-bar style for a more editorial look.
 */

import React from "react";
import { fmtINR, PALETTE } from "./chartConfig";

export default function TopCitiesChart({ data }) {
  if (!data?.length) return <EmptyState />;

  const max = Math.max(...data.map((d) => d.value));

  return (
    <div className="flex flex-col gap-2.5">
      {data.map((d, i) => (
        <div key={d.name} className="flex items-center gap-3">
          {/* Rank */}
          <span className="text-[10px] font-mono text-white/20 w-4 text-right shrink-0">
            {i + 1}
          </span>
          {/* City name */}
          <span className="text-xs text-white/60 w-24 shrink-0 truncate">{d.name}</span>
          {/* Bar */}
          <div className="flex-1 h-1.5 bg-surface-600 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: PALETTE[i % PALETTE.length],
                opacity: 0.8,
              }}
            />
          </div>
          {/* Value */}
          <span
            className="text-xs font-mono font-bold w-20 text-right shrink-0"
            style={{ color: PALETTE[i % PALETTE.length] }}
          >
            {fmtINR(d.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-48 text-white/20 text-sm font-mono">
      No data
    </div>
  );
}
