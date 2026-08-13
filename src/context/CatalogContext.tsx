import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase";
import type { Brand, Category, Product } from "../types";
import { mapProduct, type DbProductRow } from "../lib/mapProduct";

interface CatalogContextValue {
  categories: Category[];
  brands: Brand[];
  products: Product[];
  loading: boolean;
  error: string | null;
  getCategory: (id: string) => Category | undefined;
  getBrand: (id: string) => Brand | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  allCompatibleModels: () => string[];
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [categoriesRes, brandsRes, productsRes] = await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("brands").select("*").order("name"),
      supabase.from("products").select("*, product_variants(*)").eq("active", true),
    ]);

    const firstError = categoriesRes.error ?? brandsRes.error ?? productsRes.error;
    if (firstError) {
      setError(firstError.message);
      setLoading(false);
      return;
    }

    setCategories(categoriesRes.data ?? []);
    setBrands(brandsRes.data ?? []);
    setProducts((productsRes.data as DbProductRow[] | null)?.map(mapProduct) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const value = useMemo<CatalogContextValue>(() => {
    return {
      categories,
      brands,
      products,
      loading,
      error,
      getCategory: (id) => categories.find((c) => c.id === id),
      getBrand: (id) => brands.find((b) => b.id === id),
      getProductBySlug: (slug) => products.find((p) => p.slug === slug),
      allCompatibleModels: () => {
        const models = new Set<string>();
        products.forEach((p) => p.compatibleModels.forEach((m) => models.add(m)));
        return Array.from(models).sort();
      },
      refresh: load,
    };
  }, [categories, brands, products, loading, error, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog debe usarse dentro de <CatalogProvider>");
  return ctx;
}
