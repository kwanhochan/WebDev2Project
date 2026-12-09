"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component shows a row of buttons for filtering the catalogue by category.
 * Its props are selected (the chosen category, or "" for all) and onSelect.
 * It makes one button per category from the CATEGORIES list in lib/products.js, plus an "All" button.
 * The chosen button is filled in dark, and aria-pressed tells screen readers which one it is.
 * The output is a row of filter buttons that wraps on narrow screens.
 */

import { CATEGORIES } from "@/lib/products";

export default function CategoryFilter({ selected, onSelect }) {
  const options = [{ value: "", label: "All" }, ...CATEGORIES.map((category) => ({ value: category, label: category }))];

  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          onClick={() => onSelect(option.value)}
          aria-pressed={selected === option.value}
          className={`rounded-full border px-4 py-1.5 text-sm transition ${
            selected === option.value
              ? "border-stone-900 bg-stone-900 text-white"
              : "border-stone-300 bg-white text-stone-700 hover:border-stone-900"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
