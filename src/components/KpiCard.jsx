import React from "react";

/**
 * KpiCard — displays a single financial metric.
 * accentColor: Tailwind arbitrary value or hex for the top border strip.
 */
export default function KpiCard({
  label,
  value,
  sub,
  icon,
  accentColor = "#00c896",
  loading = false,
}) {
  return (
    <div className="kpi-card group">
      {/* top accent strip */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-xl"
        style={{ background: accentColor }}
      />

      {/* icon + label row */}
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-mono uppercase tracking-widest text-white/30">
          {label}
        </span>
        {icon && (
          <span
            className="text-base opacity-60 group-hover:opacity-90 transition-opacity"
            style={{ color: accentColor }}
          >
            {icon}
          </span>
        )}
      </div>

      {/* main value */}
      {loading ? (
        <div className="h-8 w-3/4 bg-surface-600 rounded animate-pulse mt-1" />
      ) : (
        <p
          className="text-2xl font-bold font-sans tracking-tight leading-none"
          style={{ color: accentColor }}
        >
          {value}
        </p>
      )}

      {/* sub-label */}
      {sub && (
        <p className="text-xs text-white/30 mt-1 font-mono">{sub}</p>
      )}
    </div>
  );
}
