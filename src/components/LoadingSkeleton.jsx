/**
 * LoadingSkeleton.jsx
 * Pulsing placeholder shown while the API request is in-flight.
 * Mirrors the exact grid layout of the real dashboard so there is
 * no layout shift when data arrives.
 */

import React from "react";

function SkeletonBlock({ className = "" }) {
  return (
    <div className={`bg-surface-700 rounded-xl animate-pulse ${className}`} />
  );
}

export default function LoadingSkeleton() {
  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-24" />
        ))}
      </div>

      {/* Row 1 charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SkeletonBlock className="lg:col-span-2 h-72" />
        <SkeletonBlock className="h-72" />
      </div>

      {/* Row 2 charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SkeletonBlock className="lg:col-span-2 h-64" />
        <SkeletonBlock className="h-64" />
      </div>

      {/* Row 3 charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SkeletonBlock className="h-56" />
        <SkeletonBlock className="h-56" />
      </div>
    </div>
  );
}
