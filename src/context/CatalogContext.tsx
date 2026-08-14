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
  offline: boolean;
  getCategory: (id: string) => Category | undefined;
  getBrand: (id: string) => Brand | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  allCompatibleModels: () => string[];
  refresh: () => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

const CACHE_KEY = "luccell-catalog-cache-v1";

interface CatalogCache {
  categories: Category[];
  brands: Brand[];
  products: Product[];
}

function readCache(): CatalogCache | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as CatalogCache) : null;
  } catch {
    return null;
  }
}

function writeCache(data: CatalogCache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // localStorage lleno o no disponible (modo privado, etc.) — no es crítico
  }
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const cached = useMemo(() => readCache(), []);
  const [categories, setCategories] = useState<Category[]>(cached?.categories ?? []);
  const [brands, setBrands] = useState<Brand[]>(cached?.brands ?? []);
  const [products, setProducts] = useState<Product[]>(cached?.products ?? []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    setError(null);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setOffline(true);
      setLoading(false);
      return;
    }

    const [categoriesRes, brandsRes, productsRes] = await Promise.all([
      supabase.from("categories").select("*").order("name"),
      supabase.from("brands").select("*").order("name"),
      supabase.from("products").select("*, product_variants(*)").eq("active", true),
    ]);

    const firstError = categoriesRes.error ?? brandsRes.error ?? productsRes.error;
    if (firstError) {
      // Sin catálogo en caché no hay nada que mostrar: error real.
      // Con caché, tratamos el fallo como "seguimos offline" y usamos lo que ya había.
      setOffline(true);
      if (!cached) setError(firstError.message);
      setLoading(false);
      return;
    }

    const fresh: CatalogCache = {
      categories: categoriesRes.data ?? [],
      brands: brandsRes.data ?? [],
      products: (productsRes.data as DbProductRow[] | null)?.map(mapProduct) ?? [],
    };

    setCategories(fresh.categories);
    setBrands(fresh.brands);
    setProducts(fresh.products);
    writeCache(fresh);
    setOffline(false);
    setLoading(false);
  }, [cached]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    function handleOnline() {
      load();
    }
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, [load]);

  const value = useMemo<CatalogContextValue>(() => {
    return {
      categories,
      brands,
      products,
      loading,
      error,
      offline,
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
  }, [categories, brands, products, loading, error, offline, load]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog debe usarse dentro de <CatalogProvider>");
  return ctx;
}
