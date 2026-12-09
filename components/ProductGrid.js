/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This component lays out a list of products as a responsive grid of cards.
 * Its props are products (the list) and an optional emptyMessage.
 * It uses the JavaScript map method to make one ProductCard per product.
 * The grid shows two columns on phones, three on tablets and four on wide screens.
 * The output is the grid, or the empty message when the list has no products.
 */

import ProductCard from "./ProductCard";

export default function ProductGrid({ products, emptyMessage = "No products found." }) {
  if (products.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-stone-600">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
