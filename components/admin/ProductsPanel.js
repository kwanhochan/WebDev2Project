"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component is the Products tab of the admin dashboard.
 * Its props are products (the current list) and onProductsChange (to update that list after a change).
 * Admins can add a product (POST /api/products), edit every field (PUT /api/products/[id]),
 * quickly change the stock level (PATCH /api/products/[id]) and delete a product (DELETE), which
 * asks for a second click to confirm. A search box narrows the list by name or category.
 * The output is the product list with these controls, plus the ProductForm when adding or editing.
 */

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ProductForm from "./ProductForm";
import { apiRequest } from "@/lib/apiClient";
import { formatPrice } from "@/lib/products";

export default function ProductsPanel({ products, onProductsChange }) {
  // null = no form, "new" = adding, otherwise the product being edited
  const [editing, setEditing] = useState(null);
  const [filterText, setFilterText] = useState("");
  const [stockDrafts, setStockDrafts] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [message, setMessage] = useState({ text: "", isError: false });

  // ----- The list, narrowed by the search box -----
  const visibleProducts = useMemo(() => {
    const words = filterText.trim().toLowerCase();
    const sorted = [...products].sort((a, b) => a.name.localeCompare(b.name));
    if (!words) return sorted;
    return sorted.filter(
      (product) => product.name.toLowerCase().includes(words) || product.category.toLowerCase().includes(words)
    );
  }, [products, filterText]);

  const showMessage = (text, isError = false) => setMessage({ text, isError });

  // ----- Save from the form: POST for a new product, PUT for an existing one -----
  const handleSave = async (values) => {
    if (editing === "new") {
      const created = await apiRequest("/api/products", "POST", values);
      onProductsChange([...products, created]);
      showMessage('Added "' + created.name + '".');
    } else {
      const updated = await apiRequest("/api/products/" + editing.id, "PUT", values);
      onProductsChange(products.map((product) => (product.id === updated.id ? updated : product)));
      showMessage('Saved "' + updated.name + '".');
    }
    setEditing(null);
  };

  // ----- Quick stock change: PATCH only the stock field -----
  const saveStock = async (product) => {
    const stock = Number(stockDrafts[product.id]);
    setBusyId(product.id);
    try {
      const updated = await apiRequest("/api/products/" + product.id, "PATCH", { stock });
      onProductsChange(products.map((item) => (item.id === updated.id ? updated : item)));
      setStockDrafts(({ [product.id]: _saved, ...others }) => others);
      showMessage("Stock for \"" + updated.name + '" is now ' + updated.stock + ".");
    } catch (error) {
      showMessage(error.message, true);
    }
    setBusyId(null);
  };

  // ----- Delete (after the second click) -----
  const deleteProduct = async (product) => {
    setBusyId(product.id);
    try {
      await apiRequest("/api/products/" + product.id, "DELETE");
      onProductsChange(products.filter((item) => item.id !== product.id));
      showMessage('Deleted "' + product.name + '".');
    } catch (error) {
      showMessage(error.message, true);
    }
    setConfirmDeleteId(null);
    setBusyId(null);
  };

  // ----- Adding or editing: show the form instead of the list -----
  if (editing) {
    return (
      <ProductForm
        product={editing === "new" ? null : editing}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label htmlFor="admin-filter" className="sr-only">
          Filter products
        </label>
        <input
          id="admin-filter"
          type="search"
          value={filterText}
          onChange={(event) => setFilterText(event.target.value)}
          placeholder="Filter by name or category…"
          className="w-full rounded-full border border-stone-300 bg-white px-5 py-2.5 sm:max-w-xs"
        />
        <button
          type="button"
          onClick={() => {
            setMessage({ text: "", isError: false });
            setEditing("new");
          }}
          className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700"
        >
          Add product
        </button>
      </div>

      {message.text && (
        <p role="status" className={`mt-4 rounded-xl px-4 py-3 text-sm ${message.isError ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
          {message.text}
        </p>
      )}

      {/* Product rows: stacked on phones, in columns on wider screens */}
      <ul className="mt-6 divide-y divide-stone-200 rounded-3xl border border-stone-200 bg-white">
        {visibleProducts.length === 0 && <li className="p-8 text-center text-stone-500">No products match.</li>}

        {visibleProducts.map((product) => {
          const draft = stockDrafts[product.id];
          const stockValue = draft ?? String(product.stock);
          const stockChanged = draft !== undefined && draft !== String(product.stock);
          const isBusy = busyId === product.id;

          return (
            <li key={product.id} className={`flex flex-col gap-4 p-4 md:flex-row md:items-center ${isBusy ? "opacity-60" : ""}`}>
              {/* Picture, name, category and price */}
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                  <Image src={product.imageUrl} alt="" fill unoptimized sizes="56px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <Link href={"/products/" + product.id} className="block truncate font-medium text-stone-900 hover:underline">
                    {product.name}
                  </Link>
                  <p className="text-sm text-stone-500">
                    {product.category} · {formatPrice(product.price)} · {product.sizes.join(", ")}
                  </p>
                </div>
              </div>

              {/* Quick stock edit */}
              <div className="flex items-center gap-2">
                <label htmlFor={"stock-" + product.id} className="text-sm text-stone-500">
                  Stock
                </label>
                <input
                  id={"stock-" + product.id}
                  type="number"
                  min="0"
                  step="1"
                  value={stockValue}
                  onChange={(event) => setStockDrafts({ ...stockDrafts, [product.id]: event.target.value })}
                  className={`w-20 rounded-lg border px-2 py-1.5 text-right ${
                    product.stock === 0 ? "border-red-300" : product.stock < 10 ? "border-amber-300" : "border-stone-300"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => saveStock(product)}
                  disabled={!stockChanged || isBusy}
                  className="rounded-full border border-stone-300 px-3 py-1.5 text-sm text-stone-800 hover:bg-stone-100 disabled:opacity-40"
                >
                  Save
                </button>
              </div>

              {/* Edit and delete */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMessage({ text: "", isError: false });
                    setEditing(product);
                  }}
                  disabled={isBusy}
                  className="rounded-full border border-stone-300 px-3 py-1.5 text-sm text-stone-800 hover:bg-stone-100"
                >
                  Edit
                </button>
                {confirmDeleteId === product.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product)}
                      disabled={isBusy}
                      className="rounded-full bg-red-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-800"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-2 py-1.5 text-sm text-stone-500 hover:text-stone-900"
                    >
                      Keep
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(product.id)}
                    disabled={isBusy}
                    className="rounded-full px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
