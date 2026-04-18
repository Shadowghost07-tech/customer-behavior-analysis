/**
 * Sidebar.jsx
 * Left-hand filter panel. Receives `options` (from /filters endpoint) and
 * `filters` + `onChange` from Dashboard. Every dropdown change triggers an
 * immediate re-fetch via the parent's state — no submit button required.
 *
 * The "Item Purchased" list is dynamically narrowed when Category changes,
 * so users never see irrelevant items (e.g. Furniture items under Clothing).
 */

import React, { useMemo } from "react";
import {
  LayoutDashboard,
  SlidersHorizontal,
  Database,
  RefreshCw,
  ChevronDown,
} from "lucide-react";

// Items that belong to each category — used to narrow the item dropdown
const CATEGORY_ITEMS = {
  Clothing:    ["Blouse","Coat","Dress","Gloves","Hat","Hoodie","Jacket","Jeans","Pants","Scarf","Shirt","Shorts","Skirt","Socks","Sweater","T-shirt"],
  Accessories: ["Backpack","Belt","Handbag","Jewelry","Shoes","Sunglasses"],
  Footwear:    ["Boots","Sandals","Sneakers"],
  Outerwear:   ["Blouse","Coat","Jacket","Sweater"],
  Books:       ["Comics","Magazine","Novel","Textbook"],
  Electronics: ["Headphones","Laptop","Mobile","Tablet"],
  Furniture:   ["Bed","Chair","Sofa","Table"],
  Snacks:      ["Biscuits","Chips","Chocolate","Namkeen"],
};

function SelectField({ id, label, value, onChange, options, disabled = false }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[10px] font-mono uppercase tracking-[0.14em] text-white/35"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="select-field pr-8 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <option value="All">All</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          size={12}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none"
        />
      </div>
    </div>
  );
}

export default function Sidebar({
  options,
  filters,
  onChange,
  rowCount,
  loading,
}) {
  // Narrow the item list based on selected category
  const itemOptions = useMemo(() => {
    if (!options) return [];
    if (filters.category === "All") return options.items;
    return CATEGORY_ITEMS[filters.category] || options.items;
  }, [options, filters.category]);

  function handleChange(key, value) {
    // When category changes, reset item to "All" so stale selections
    // don't silently return zero results.
    if (key === "category") {
      onChange({ ...filters, category: value, item: "All" });
    } else {
      onChange({ ...filters, [key]: value });
    }
  }

  function resetFilters() {
    onChange({
      city:          "All",
      category:      "All",
      item:          "All",
      paymentMethod: "All",
      dataset:       "All",
    });
  }

  return (
    <aside className="flex flex-col w-64 shrink-0 bg-surface-800 border-r border-white/[0.07] min-h-screen">
      {/* ── Logo / title ── */}
      <div className="px-5 py-5 border-b border-white/[0.07]">
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #00c896 0%, #00a87e 100%)",
              boxShadow: "0 0 14px rgba(0,200,150,0.35)",
            }}
          >
            <LayoutDashboard size={14} className="text-surface-900" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight leading-none">
              Customer<span className="text-accent"> Behavior</span>
            </h1>
            <p className="text-[10px] text-white/30 font-mono mt-0.5">
              BFSI Analytics
            </p>
          </div>
        </div>
      </div>

      {/* ── Dataset stats strip ── */}
      <div className="mx-4 mt-4 px-3 py-2.5 rounded-lg bg-accent/[0.07] border border-accent/20">
        <div className="flex items-center gap-2 mb-1.5">
          <Database size={11} className="text-accent" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-accent">
            Dataset
          </span>
        </div>
        <div className="flex justify-between items-end">
          <div>
            <p className="text-xs text-white/50 font-mono">Consumer</p>
            <p className="text-sm font-bold text-white">100,000</p>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div>
            <p className="text-xs text-white/50 font-mono">BFSI</p>
            <p className="text-sm font-bold text-white">5,000</p>
          </div>
          <div className="w-px h-8 bg-white/10" />
          <div>
            <p className="text-xs text-white/50 font-mono">Total</p>
            <p className="text-sm font-bold text-accent">105,000</p>
          </div>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="px-4 py-4 flex-1 overflow-y-auto scrollbar-thin">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={12} className="text-white/30" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-white/30">
            Filters
          </span>
        </div>

        <div className="flex flex-col gap-4">
          {/* Dataset Source */}
          <SelectField
            id="filter-dataset"
            label="Data Source"
            value={filters.dataset}
            onChange={(v) => handleChange("dataset", v)}
            options={options?.datasets || []}
          />

          {/* Category */}
          <SelectField
            id="filter-category"
            label="Category"
            value={filters.category}
            onChange={(v) => handleChange("category", v)}
            options={options?.categories || []}
          />

          {/* Item — narrowed by Category */}
          <SelectField
            id="filter-item"
            label="Item Purchased"
            value={filters.item}
            onChange={(v) => handleChange("item", v)}
            options={itemOptions}
          />

          {/* City */}
          <SelectField
            id="filter-city"
            label="City"
            value={filters.city}
            onChange={(v) => handleChange("city", v)}
            options={options?.cities || []}
          />

          {/* Payment Method */}
          <SelectField
            id="filter-payment"
            label="Payment Method"
            value={filters.paymentMethod}
            onChange={(v) => handleChange("paymentMethod", v)}
            options={options?.paymentMethods || []}
          />
        </div>

        {/* Reset button */}
        <button
          onClick={resetFilters}
          className="mt-6 w-full flex items-center justify-center gap-2
                     py-2 px-4 rounded-lg border border-white/10 text-xs
                     text-white/50 hover:text-white hover:border-white/20
                     hover:bg-white/[0.04] transition-all duration-150 font-mono"
        >
          <RefreshCw size={11} />
          Reset Filters
        </button>
      </div>

      {/* ── Record count footer ── */}
      <div className="px-4 py-3 border-t border-white/[0.07]">
        <p className="text-[10px] font-mono text-white/25 uppercase tracking-widest mb-0.5">
          Matching Records
        </p>
        {loading ? (
          <div className="h-5 w-20 bg-surface-600 rounded animate-pulse" />
        ) : (
          <p className="text-sm font-bold text-accent font-mono">
            {rowCount != null ? rowCount.toLocaleString("en-IN") : "—"}
          </p>
        )}
      </div>
    </aside>
  );
}
