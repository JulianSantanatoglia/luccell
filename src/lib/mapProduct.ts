import type { IllustrationKind, Product, Variant } from "../types";

export interface DbVariantRow {
  id: string;
  color: string;
  color_hex: string;
  compatible_model: string | null;
  sku: string;
  stock: number;
}

export interface DbProductRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  category_id: string;
  brand_id: string;
  compatible_models: string[];
  price: number | string;
  compare_at_price: number | string | null;
  featured: boolean;
  best_seller: boolean;
  on_sale: boolean;
  tags: string[];
  illustration: string;
  active: boolean;
  product_variants: DbVariantRow[];
}

export function mapVariant(row: DbVariantRow): Variant {
  return {
    id: row.id,
    color: row.color,
    colorHex: row.color_hex,
    compatibleModel: row.compatible_model ?? undefined,
    sku: row.sku,
    stock: row.stock,
  };
}

export function mapProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    categoryId: row.category_id,
    brandId: row.brand_id,
    compatibleModels: row.compatible_models ?? [],
    price: Number(row.price),
    compareAtPrice: row.compare_at_price != null ? Number(row.compare_at_price) : undefined,
    featured: row.featured,
    bestSeller: row.best_seller,
    onSale: row.on_sale,
    tags: row.tags ?? [],
    illustration: row.illustration as IllustrationKind,
    active: row.active,
    variants: (row.product_variants ?? []).map(mapVariant),
  };
}
