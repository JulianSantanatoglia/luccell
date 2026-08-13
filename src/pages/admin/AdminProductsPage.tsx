import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Download, Plus, Search, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useCatalog } from "../../context/CatalogContext";
import { mapProduct, type DbProductRow } from "../../lib/mapProduct";
import { totalStock } from "../../lib/catalog";
import { formatPrice } from "../../lib/format";
import { downloadCsv } from "../../lib/csv";
import { ProductIllustration } from "../../components/illustrations/ProductIllustration";
import type { Product } from "../../types";

export function AdminProductsPage() {
  const { categories, brands, getCategory, getBrand, refresh } = useCatalog();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data } = await supabase.from("products").select("*, product_variants(*)").order("title");
    setProducts((data as DbProductRow[] | null)?.map(mapProduct) ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function toggleActive(product: Product) {
    setBusyId(product.id);
    await supabase.from("products").update({ active: !product.active }).eq("id", product.id);
    await load();
    await refresh();
    setBusyId(null);
  }

  async function handleDelete(product: Product) {
    if (!confirm(`¿Eliminar "${product.title}"? Esta acción no se puede deshacer.`)) return;
    setBusyId(product.id);
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) {
      alert(
        error.code === "23503"
          ? "No se puede eliminar: este producto tiene pedidos asociados. Podés desactivarlo en su lugar."
          : "No se pudo eliminar el producto."
      );
    } else {
      await load();
      await refresh();
    }
    setBusyId(null);
  }

  const filtered = products.filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  function handleExport() {
    downloadCsv(
      "productos.csv",
      filtered.map((p) => ({
        titulo: p.title,
        slug: p.slug,
        categoria: getCategory(p.categoryId)?.name ?? "",
        marca: getBrand(p.brandId)?.name ?? "",
        precio: p.price,
        precio_anterior: p.compareAtPrice ?? "",
        stock_total: totalStock(p),
        activo: p.active ? "si" : "no",
      }))
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Productos</h1>
          <p className="text-sm text-ink-500">{products.length} productos en catálogo</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-full border border-ink-200 px-4 py-2.5 text-sm font-medium text-ink-700 hover:border-brand-400"
          >
            <Download size={16} /> Exportar CSV
          </button>
          <Link
            to="/admin/productos/nuevo"
            className="flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
          >
            <Plus size={16} /> Nuevo producto
          </Link>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5">
        <Search size={16} className="text-ink-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar producto..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
        />
      </div>

      {loading ? (
        <p className="text-sm text-ink-500">Cargando productos...</p>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-ink-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">Categoría</th>
                <th className="px-4 py-3">Marca</th>
                <th className="px-4 py-3">Precio</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const category = getCategory(p.categoryId);
                const brand = getBrand(p.brandId);
                const stock = totalStock(p);
                return (
                  <motion.tr
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: busyId === p.id ? 0.5 : 1 }}
                    className="border-b border-ink-50 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-ink-50">
                          <ProductIllustration kind={p.illustration} accent={category?.color ?? "#7c3aed"} className="h-full w-full" />
                        </div>
                        <Link to={`/admin/productos/${p.id}`} className="font-medium text-ink-900 hover:text-brand-600">
                          {p.title}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-600">{category?.name}</td>
                    <td className="px-4 py-3 text-ink-600">{brand?.name}</td>
                    <td className="px-4 py-3 text-ink-900">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">
                      <span className={stock === 0 ? "font-medium text-accent-500" : "text-ink-600"}>{stock} u.</span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleActive(p)}
                        disabled={busyId === p.id}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          p.active ? "bg-success-500/10 text-success-500" : "bg-ink-100 text-ink-500"
                        }`}
                      >
                        {p.active ? "Activo" : "Inactivo"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleDelete(p)}
                        disabled={busyId === p.id}
                        className="text-ink-400 hover:text-accent-500"
                        aria-label="Eliminar"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="p-8 text-center text-sm text-ink-500">No se encontraron productos.</p>
          )}
        </div>
      )}

      <p className="text-xs text-ink-400">{categories.length} categorías · {brands.length} marcas</p>
    </div>
  );
}
