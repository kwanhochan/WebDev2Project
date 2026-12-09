/*
 * Author: Ngor Ruot
 * Description:
 * Converts database product records into the
 * format expected by the storefront.
 */

export function formatProduct(product) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: Number(product.price),
    category: product.category,
    sizes: product.sizes,
    stock: product.stock,
    releaseDate: product.release_date,
    imageUrl: product.image_url,
  };
}
