/**
 * Shared Recharts configuration — colours, tooltip styles, formatters.
 * Centralising these prevents drift between charts and makes restyling trivial.
 */

export const COLORS = {
  accent:  "#00c896",
  info:    "#63b3ed",
  purple:  "#b794f4",
  warning: "#f6ad55",
  danger:  "#f56565",
  teal:    "#38b2ac",
  pink:    "#fc8181",
  muted:   "#4a5568",
};

export const PALETTE = [
  COLORS.accent,
  COLORS.info,
  COLORS.purple,
  COLORS.warning,
  COLORS.danger,
  COLORS.teal,
  COLORS.pink,
];

/** Recharts custom tooltip container style */
export const TOOLTIP_STYLE = {
  backgroundColor: "#0d1117",
  border:          "1px solid rgba(255,255,255,0.10)",
  borderRadius:    "8px",
  color:           "#e6eaf2",
  fontFamily:      "'JetBrains Mono', monospace",
  fontSize:        "12px",
};

/** Recharts axis tick style */
export const AXIS_TICK_STYLE = {
  fill:       "#46526a",
  fontSize:   10,
  fontFamily: "'JetBrains Mono', monospace",
};

/** Format large INR values to Cr / L / K */
export function fmtINR(value) {
  if (value == null) return "₹0";
  const n = Number(value);
  if (n >= 1e7)  return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5)  return `₹${(n / 1e5).toFixed(1)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

/** Format a percentage */
export function fmtPct(value) {
  return `${Number(value).toFixed(1)}%`;
}

/** Format count with commas */
export function fmtCount(value) {
  return Number(value).toLocaleString("en-IN");
}
