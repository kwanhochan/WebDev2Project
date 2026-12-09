"use client";

/*
 * Author: Zain Ahmed
 * Date: December 8, 2026
 * Description:
 * This component is the form admins use to add a new product or edit an existing one.
 * Its props are product (the product to edit, or null for a new one), onSave(values) and onCancel().
 * It keeps every field in state, offers the existing pictures in public/products as suggestions,
 * and shows a live preview of the chosen picture. Sizes are typed as a comma-separated list.
 * On submit it calls onSave, which sends the values to the API, and shows the server's error message if any.
 * The output is the form, with a Save button that is disabled while the request is running.
 */

import { useState } from "react";
import Image from "next/image";
import { CATEGORIES } from "@/lib/products";

// The pictures that come with the project, offered as suggestions
const PICTURES = ["beanie", "cargo", "hoodie", "jacket", "jeans", "longsleeve", "puffer", "shirt", "sneakers", "tee", "tote"].map(
  (name) => "/products/" + name + ".svg"
);

const today = () => new Date().toISOString().slice(0, 10);

export default function ProductForm({ product, onSave, onCancel }) {
  const isNew = !product;

  // ----- State: one value per field (numbers kept as text while typing) -----
  const [values, setValues] = useState({
    name: product?.name ?? "",
    category: product?.category ?? CATEGORIES[0],
    price: product ? String(product.price) : "",
    stock: product ? String(product.stock) : "0",
    sizes: product?.sizes.join(", ") ?? "S, M, L",
    description: product?.description ?? "",
    imageUrl: product?.imageUrl ?? PICTURES[0],
    releaseDate: product?.releaseDate ?? today(),
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const setField = (field) => (event) => setValues({ ...values, [field]: event.target.value });

  // Only preview pictures the page is allowed to show
  const canPreview = /^\/[^/]/.test(values.imageUrl) || /^https:\/\//.test(values.imageUrl);

  // ----- Submit -----
  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setErrorMessage("");
    try {
      await onSave({
        ...values,
        price: Number(values.price),
        stock: Number(values.stock),
        sizes: values.sizes.split(",").map((size) => size.trim()).filter(Boolean),
      });
    } catch (error) {
      setErrorMessage(error.message);
      setIsSaving(false);
    }
  };

  const inputClasses =
    "mt-1 w-full rounded-xl border border-stone-300 bg-white px-4 py-2.5 focus:border-stone-900 focus:outline-none focus:ring-1 focus:ring-stone-900";

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-stone-200 bg-white p-6">
      <h2 className="font-serif text-2xl text-stone-900">{isNew ? "Add a product" : "Edit " + product.name}</h2>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_16rem]">
        {/* Fields */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="product-name" className="text-sm font-medium text-stone-700">Name</label>
            <input id="product-name" required maxLength={80} value={values.name} onChange={setField("name")} className={inputClasses} />
          </div>

          <div>
            <label htmlFor="product-category" className="text-sm font-medium text-stone-700">Category</label>
            <select id="product-category" value={values.category} onChange={setField("category")} className={inputClasses}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="product-release" className="text-sm font-medium text-stone-700">Release date</label>
            <input id="product-release" type="date" required value={values.releaseDate} onChange={setField("releaseDate")} className={inputClasses} />
          </div>

          <div>
            <label htmlFor="product-price" className="text-sm font-medium text-stone-700">Price ($)</label>
            <input id="product-price" type="number" required min="0" step="0.01" value={values.price} onChange={setField("price")} className={inputClasses} />
          </div>

          <div>
            <label htmlFor="product-stock" className="text-sm font-medium text-stone-700">Stock</label>
            <input id="product-stock" type="number" required min="0" step="1" value={values.stock} onChange={setField("stock")} className={inputClasses} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-sizes" className="text-sm font-medium text-stone-700">Sizes</label>
            <input id="product-sizes" required value={values.sizes} onChange={setField("sizes")} className={inputClasses} aria-describedby="sizes-help" />
            <p id="sizes-help" className="mt-1 text-xs text-stone-500">Separate sizes with commas, for example: XS, S, M, L or One size</p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-image" className="text-sm font-medium text-stone-700">Picture</label>
            <input id="product-image" required list="picture-list" value={values.imageUrl} onChange={setField("imageUrl")} className={inputClasses} aria-describedby="image-help" />
            <datalist id="picture-list">
              {PICTURES.map((picture) => (
                <option key={picture} value={picture} />
              ))}
            </datalist>
            <p id="image-help" className="mt-1 text-xs text-stone-500">A picture from /products/… or an https:// address.</p>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-description" className="text-sm font-medium text-stone-700">Description</label>
            <textarea id="product-description" rows={4} maxLength={1000} value={values.description} onChange={setField("description")} className={inputClasses} />
          </div>
        </div>

        {/* Picture preview */}
        <div>
          <p className="text-sm font-medium text-stone-700">Preview</p>
          <div className="relative mt-1 aspect-square overflow-hidden rounded-2xl bg-stone-100">
            {canPreview && <Image src={values.imageUrl} alt="" fill unoptimized sizes="16rem" className="object-cover" />}
          </div>
        </div>
      </div>

      {errorMessage && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">
          {errorMessage}
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-400"
        >
          {isSaving ? "Saving…" : isNew ? "Add product" : "Save changes"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
          className="rounded-full border border-stone-300 px-6 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
