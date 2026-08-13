import type { Product } from "../types";

export function totalStock(product: Product) {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}

export function isOutOfStock(product: Product) {
  return totalStock(product) === 0;
}
