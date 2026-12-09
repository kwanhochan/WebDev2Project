"use client";

/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component is the shop's catalogue: search, category filter, sorting and pages.
 * Its props are initialCategory and initialSearch, read from the address (?category=…).
 * It loads every product once with fetchProducts(), then filters, sorts and splits them
 * into pages of 12 in the browser, so changing a filter is instant and needs no new request.
 * Searching waits until typing pauses, and the address bar is kept up to date so a filtered
 * page can be shared or refreshed. The output is the controls, the product grid and page buttons.
 */

import { useEffect, useMemo, useState } from "react";
import SearchBar from "./SearchBar";
import CategoryFilter from "./CategoryFilter";
import ProductGrid from "./ProductGrid";
import { fetchProducts } from "@/lib/products";

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name" },
];

// How each sort choice compares two products
const COMPARE = {
  newest: (a, b) => String(b.releaseDate).localeCompare(String(a.releaseDate)),
  "price-asc": (a, b) => Number(a.price) - Number(b.price),
  "price-desc": (a, b) => Number(b.price) - Number(a.price),
  name: (a, b) => a.name.localeCompare(b.name),
};

export default function ProductCatalogue({ initialCategory = "", initialSearch = "" }) {
  // ----- State: the shopper's choices -----
  const [searchText, setSearchText] = useState(initialSearch);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  // ----- State: the products from the backend -----
  const [products, setProducts] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // ----- Load every product once -----
  useEffect(() => {
    let isActive = true;

    fetchProducts()
      .then((list) => {
        if (isActive) setProducts(list);
      })
      .catch((error) => {
        if (isActive) setErrorMessage(error.message);
      });

    return () => {
      isActive = false;
    };
  }, []);

  // ----- Wait until typing pauses before searching -----
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchText]);

  // ----- Keep the address bar in step (without reloading the page) -----
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    window.history.replaceState(null, "", params.size ? "?" + params : window.location.pathname);
  }, [search, category]);

  // ----- Filter and sort (worked out again only when a choice or the list changes) -----
  const matches = useMemo(() => {
    if (!products) return [];
    const words = search.toLowerCase();
    return products
      .filter((product) => !category || product.category === category)
      .filter((product) => !words || product.name.toLowerCase().includes(words))
      .sort(COMPARE[sort]);
  }, [products, search, category, sort]);

  // ----- The current page -----
  const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const firstIndex = (currentPage - 1) * PAGE_SIZE;
  const pageProducts = matches.slice(firstIndex, firstIndex + PAGE_SIZE);

  // ----- Changing a filter always goes back to page 1 -----
  const chooseCategory = (value) => {
    setCategory(value);
    setPage(1);
  };
  const chooseSort = (value) => {
    setSort(value);
    setPage(1);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl text-stone-900">{category || "All products"}</h1>

      {/* Controls */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchBar value={searchText} onChange={setSearchText} />
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-stone-600">
            Sort by
          </label>
          <select
            id="sort"
            value={sort}
            onChange={(event) => chooseSort(event.target.value)}
            className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm text-stone-900"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="mt-4">
        <CategoryFilter selected={category} onSelect={chooseCategory} />
      </div>

      {/* Results */}
      <div className="mt-8">
        {errorMessage && <p className="text-red-700">{errorMessage}</p>}

        {!errorMessage && products === null && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
              <div key={number} className="aspect-[3/4] animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        )}

        {products && (
          <>
            <p className="mb-4 text-sm text-stone-500">
              {matches.length === 0
                ? "No matches"
                : "Showing " + (firstIndex + 1) + "–" + (firstIndex + pageProducts.length) + " of " + matches.length + " products"}
            </p>
            <ProductGrid
              products={pageProducts}
              emptyMessage={search ? 'Nothing matches "' + search + '". Try another word.' : "No products in this category yet."}
            />
          </>
        )}
      </div>

      {/* Previous / Next */}
      {products && totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="rounded-full border border-stone-300 px-5 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm text-stone-600">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="rounded-full border border-stone-300 px-5 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
