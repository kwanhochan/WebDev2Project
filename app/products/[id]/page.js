/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This page answers /products/[id], one product's own page (for example /products/abc123).
 * Its input is the id in the address, which Next.js passes in as params.
 * It reads the id on the server and hands it to the ProductDetail component.
 * ProductDetail loads the product from the API and shows it with the size and Add to cart controls.
 * The output is the product's page.
 */

import ProductDetail from "@/components/ProductDetail";

export const metadata = {
  title: "Product | Threadline",
};

export default async function ProductPage({ params }) {
  const { id } = await params;
  return <ProductDetail id={decodeURIComponent(id)} />;
}
