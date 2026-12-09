/*
 * Author: Kwan Ho Chan
 * Date: December 8, 2026
 * Description:
 * This page answers the /products address: the shop's full catalogue.
 * Its input is the optional address values, for example /products?category=Hoodies.
 * It reads the category and search text from the address on the server,
 * checks the category is a real one, and hands both to the ProductCatalogue component.
 * The catalogue does the searching, filtering, sorting and paging in the browser.
 * The output is the catalogue page.
 */

import ProductCatalogue from "@/components/ProductCatalogue";
import { CATEGORIES } from "@/lib/products";

export const metadata = {
  title: "Shop | Threadline",
};

export default async function ProductsPage({ searchParams }) {
  const { category, search } = await searchParams;

  return (
    <ProductCatalogue
      initialCategory={CATEGORIES.includes(category) ? category : ""}
      initialSearch={typeof search === "string" ? search.slice(0, 50) : ""}
    />
  );
}
