"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component is the administrator dashboard shown on /admin.
 * Its prop is currentUserId, the signed-in admin's id, so they cannot change their own role.
 * When it appears it loads the products (GET /api/products) and the users (GET /api/admin/users)
 * at the same time with Promise.all, then shows a summary and two tabs: Products and Users.
 * Each tab is its own component and reports changes back here, so the summary numbers stay correct.
 * The output is the dashboard, with loading and error states.
 */

import { useCallback, useEffect, useState } from "react";
import ProductsPanel from "./ProductsPanel";
import UsersPanel from "./UsersPanel";
import { apiRequest } from "@/lib/apiClient";

const TABS = [
  { value: "products", label: "Products" },
  { value: "users", label: "Users" },
];

export default function AdminDashboard({ currentUserId }) {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState(null);
  const [users, setUsers] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // ----- Load products and users in parallel -----
  const loadAll = useCallback(async () => {
    const [productList, userList] = await Promise.all([apiRequest("/api/products"), apiRequest("/api/admin/users")]);
    return { productList, userList };
  }, []);

  useEffect(() => {
    let isActive = true;
    loadAll()
      .then(({ productList, userList }) => {
        if (!isActive) return;
        setProducts(productList);
        setUsers(userList);
      })
      .catch((error) => {
        if (isActive) setErrorMessage(error.message);
      });
    return () => {
      isActive = false;
    };
  }, [loadAll]);

  // ----- Summary numbers -----
  const summary = products && users && [
    { label: "Products", value: products.length },
    { label: "Sold out", value: products.filter((product) => product.stock === 0).length },
    { label: "Low stock (under 10)", value: products.filter((product) => product.stock > 0 && product.stock < 10).length },
    { label: "Users", value: users.length },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <p className="text-sm font-medium uppercase tracking-widest text-amber-700">Administrator</p>
      <h1 className="mt-1 font-serif text-4xl text-stone-900">Store dashboard</h1>

      {errorMessage && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMessage}
        </p>
      )}

      {!errorMessage && !summary && (
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((number) => (
            <div key={number} className="h-24 animate-pulse rounded-2xl bg-stone-200" />
          ))}
        </div>
      )}

      {summary && (
        <>
          {/* Summary tiles */}
          <dl className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {summary.map((tile) => (
              <div key={tile.label} className="rounded-2xl border border-stone-200 bg-white p-5">
                <dt className="text-sm text-stone-500">{tile.label}</dt>
                <dd className="mt-1 text-3xl font-medium text-stone-900">{tile.value}</dd>
              </div>
            ))}
          </dl>

          {/* Tabs */}
          <div role="tablist" aria-label="Manage" className="mt-10 flex gap-2 border-b border-stone-200">
            {TABS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="tab"
                aria-selected={tab === option.value}
                onClick={() => setTab(option.value)}
                className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                  tab === option.value ? "border-stone-900 text-stone-900" : "border-transparent text-stone-500 hover:text-stone-900"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="mt-6">
            {tab === "products" ? (
              <ProductsPanel products={products} onProductsChange={setProducts} />
            ) : (
              <UsersPanel users={users} onUsersChange={setUsers} currentUserId={currentUserId} />
            )}
          </div>
        </>
      )}
    </section>
  );
}
