/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This file holds the shared helpers the storefront pages use to get and show products.
 * Its inputs are a product id, or the product data returned by the backend's API routes.
 * fetchProducts() asks GET /api/products for every product, and fetchProduct(id) asks
 * GET /api/products/[id] for one; both throw an Error with a clear message if the request fails.
 * It also lists the clothing categories and formats prices, dates and stock for display.
 * The output is these functions and the CATEGORIES list, imported by the pages and components.
 */

// ---------- The clothing categories (must match the category names stored in Firestore) ----------
export const CATEGORIES = ["Tops", "Hoodies", "Bottoms", "Outerwear", "Shoes", "Accessories"];

// ---------- Getting products from the backend ----------

// Every product, as an array
export async function fetchProducts() {
  const response = await fetch("/api/products");
  if (!response.ok) throw new Error("Could not load products (" + response.status + ").");
  const body = await response.json();
  // Accept either a plain array or { products: [...] }
  return Array.isArray(body) ? body : body.products;
}

// One product, or null if it does not exist
export async function fetchProduct(id) {
  const response = await fetch("/api/products/" + encodeURIComponent(id));
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not load the product (" + response.status + ").");
  return response.json();
}

// ---------- Showing products ----------

// 24 → "$24.00"
export const formatPrice = (price) => "$" + Number(price).toFixed(2);

// "2026-11-15" → "November 15, 2026" (read as a calendar date, not shifted by time zone)
export const formatDate = (isoDate) =>
  new Date(String(isoDate).slice(0, 10) + "T00:00:00").toLocaleDateString("en-CA", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// A product released in the last 30 days counts as new
export const isNew = (releaseDate) =>
  Date.now() - new Date(String(releaseDate).slice(0, 10) + "T00:00:00").getTime() < 30 * 24 * 60 * 60 * 1000;

// The short stock message and its colour, used on cards and the product page
export function stockStatus(stock) {
  if (stock === 0) return { text: "Sold out", tone: "sold-out" };
  if (stock < 10) return { text: "Only " + stock + " left", tone: "low" };
  return { text: "In stock", tone: "in-stock" };
}
