"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component is the search box at the top of the catalogue.
 * Its props are value (the text typed so far) and onChange (called on every keystroke).
 * It is a controlled input: the catalogue holds the text in state and passes it back in.
 * The catalogue waits until typing pauses before it searches, so this box stays simple.
 * The output is a labelled search input.
 */

export default function SearchBar({ value, onChange }) {
  return (
    <div className="w-full sm:max-w-sm">
      <label htmlFor="search" className="sr-only">
        Search products
      </label>
      <input
        id="search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search products…"
        className="w-full rounded-full border border-stone-300 bg-white px-5 py-2.5 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900"
      />
    </div>
  );
}
