import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Download, Percent, Plus, Search, Trash2, X } from "lucide-react";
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
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [discountPanelOpen, setDiscountPanelOpen] = useState(false);
  const [discountPercent, setDiscountPercent] = useState("15");
  const [applyingDiscount, setApplyingDiscount] = useState(false);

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

  const filtered = useMemo(
    () => products.filter((p) => p.title.toLowerCase().includes(query.toLowerCase())),
    [products, query]
  );

  const allFilteredSelected = filtered.length > 0 && filtered.every((p) => selected.has(p.id));

  function toggleSelectAll() {
    setSelected((prev) => {
      if (allFilteredSelected) {
        const next = new Set(prev);
        filtered.forEach((p) => next.delete(p.id));
        return next;
      }
      const next = new Set(prev);
      filtered.forEach((p) => next.add(p.id));
      return next;
    });
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearSelection() {
    setSelected(new Set());
    setDiscountPanelOpen(false);
  }

  async function handleApplyDiscount() {
    const percent = Number(discountPercent);
    if (!percent || percent <= 0 || percent >= 100) return;
    setApplyingDiscount(true);

    const targets = products.filter((p) => selected.has(p.id));
    await Promise.all(
      targets.map((p) => {
        const basePrice = p.compareAtPrice ?? p.price;
        const newPrice = Math.round(basePrice * (1 - percent / 100) * 100) / 100;
        return supabase
          .from("products")
          .update({ price: newPrice, compare_at_price: basePrice, on_sale: true })
          .eq("id", p.id);
      })
    );

    await load();
    await refresh();
    setApplyingDiscount(false);
    setDiscountPanelOpen(false);
    clearSelection();
  }

  async function handleRemoveDiscount() {
    setApplyingDiscount(true);
    const targets = products.filter((p) => selected.has(p.id) && p.compareAtPrice != null);
    await Promise.all(
      targets.map((p) =>
        supabase.from("products").update({ price: p.compareAtPrice, compare_at_price: null, on_sale: false }).eq("id", p.id)
      )
    );
    await load();
    await refresh();
    setApplyingDiscount(false);
    clearSelection();
  }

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

      {selected.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="flex flex-wrap items-center gap-3 rounded-[20px] border border-brand-200 bg-brand-50 px-5 py-3">
              <span className="text-sm font-semibold text-brand-700">{selected.size} seleccionados</span>
              <button
                onClick={() => setDiscountPanelOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
              >
                <Percent size={14} /> Aplicar descuento
              </button>
              <button
                onClick={handleRemoveDiscount}
                disabled={applyingDiscount}
                className="rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-medium text-brand-700 disabled:opacity-50"
              >
                Quitar descuento
              </button>
              <button
                onClick={clearSelection}
                className="ml-auto flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-800"
              >
                <X size={14} /> Cancelar selección
              </button>
            </div>

            {discountPanelOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="mt-2 flex items-center gap-3 rounded-[20px] border border-ink-100 bg-white px-5 py-4"
              >
                <label className="flex items-center gap-2 text-sm text-ink-700">
                  Descuento del
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    className="w-20 rounded-lg border border-ink-200 px-2 py-1.5 text-center outline-none focus:border-brand-400"
                  />
                  %
                </label>
                <span className="text-xs text-ink-400">
                  Se calcula sobre el precio actual (o el precio original si ya tenían oferta).
                </span>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleApplyDiscount}
                  disabled={applyingDiscount}
                  className="ml-auto rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
                >
                  {applyingDiscount ? "Aplicando..." : `Aplicar a ${selected.size} producto${selected.size > 1 ? "s" : ""}`}
                </motion.button>
              </motion.div>
            )}
          </motion.div>
        )}

      {loading ? (
        <p className="text-sm text-ink-500">Cargando productos...</p>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-ink-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
                    aria-label="Seleccionar todos"
                  />
                </th>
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
                    className={`border-b border-ink-50 last:border-0 ${selected.has(p.id) ? "bg-brand-50/40" : ""}`}
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.has(p.id)}
                        onChange={() => toggleSelect(p.id)}
                        className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
                        aria-label={`Seleccionar ${p.title}`}
                      />
                    </td>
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
                    <td className="px-4 py-3 text-ink-900">
                      {formatPrice(p.price)}
                      {p.compareAtPrice && (
                        <span className="ml-1.5 text-xs text-ink-400 line-through">{formatPrice(p.compareAtPrice)}</span>
                      )}
                    </td>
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
