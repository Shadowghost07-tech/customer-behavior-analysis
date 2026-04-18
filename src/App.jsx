/**
 * App.jsx
 * Root component. Owns global filter state and passes it down to
 * Sidebar (writes filters) and Dashboard (reads filters → fetches data).
 *
 * Filter state lives here so both panels stay in sync with a single
 * source of truth — no prop-drilling via Context needed at this scale.
 */

import React, { useState, useEffect } from "react";
import Sidebar   from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Login     from "./components/Login";
import { useAnalytics, useFilterOptions } from "./hooks/useAnalytics";

const DEFAULT_FILTERS = {
  city:          "All",
  category:      "All",
  item:          "All",
  paymentMethod: "All",
  dataset:       "All",
};

export default function App() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("access_token") || null
  );
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Load dropdown options once on mount (or when token appears)
  const { options, loading: optionsLoading } = useFilterOptions(token);

  // Re-fetch analytics every time filters change.
  // The hook internally uses AbortController to cancel stale requests.
  const { data, loading, error } = useAnalytics(filters, token);

  if (!token) {
    return <Login onLogin={setToken} />;
  }

  return (
    <div className="flex h-screen bg-surface-900 overflow-hidden">
      {/* ── Sidebar ── */}
      <Sidebar
        options={options}
        filters={filters}
        onChange={setFilters}
        rowCount={data?.filteredRowCount}
        loading={loading || optionsLoading}
      />

      {/* ── Main area ── */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top header bar */}
        <header className="flex items-center justify-between px-6 py-3.5 border-b border-white/[0.07] shrink-0 bg-surface-800/60 backdrop-blur-sm">
          <div>
            <h2 className="text-base font-bold tracking-tight">
              Analytics Dashboard
            </h2>
            <p className="text-[10px] font-mono text-white/30 mt-0.5 uppercase tracking-widest">
              Indian Consumer + BFSI · 105,000 records
            </p>
          </div>

          {/* Active filter pills */}
          <div className="flex items-center gap-2 flex-wrap justify-end max-w-lg">
            {Object.entries(filters)
              .filter(([, v]) => v !== "All")
              .map(([key, val]) => (
                <span
                  key={key}
                  className="badge border-accent/30 bg-accent/[0.08] text-accent gap-1.5"
                >
                  <span className="text-accent/50 uppercase text-[9px]">{key}</span>
                  {val}
                </span>
              ))}
            {Object.values(filters).every((v) => v === "All") && (
              <span className="text-[10px] font-mono text-white/20">
                No filters active — showing all data
              </span>
            )}
          </div>
        </header>

        {/* Dashboard content */}
        <Dashboard
          data={data}
          loading={loading}
          error={error}
          filters={filters}
        />
      </main>
    </div>
  );
}
