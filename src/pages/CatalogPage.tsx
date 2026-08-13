import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, Tag, X } from "lucide-react";
import { useCatalog } from "../context/CatalogContext";
import { ProductGrid } from "../components/ProductGrid";
import { getCategoryIcon } from "../lib/categoryIcons";

type SortKey = "relevancia" | "precio-asc" | "precio-desc";

function toggleInList(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function CatalogPage() {
  const { categories, brands, products, allCompatibleModels } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const q = params.get("q") ?? "";
  const categoria = params.get("categoria") ?? "";
  const marcas = params.get("marca")?.split(",").filter(Boolean) ?? [];
  const modelos = params.get("modelo")?.split(",").filter(Boolean) ?? [];
  const ofertas = params.get("ofertas") === "1";
  const sort = (params.get("sort") as SortKey) ?? "relevancia";

  const models = useMemo(() => allCompatibleModels(), [allCompatibleModels]);

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(params);
    if (!value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  function toggleParamList(key: string, current: string[], value: string) {
    const next = toggleInList(current, value);
    updateParam(key, next.length ? next.join(",") : null);
  }

  const filtered = useMemo(() => {
    let list = products;

    if (q) {
      const needle = q.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          p.tags.some((t) => t.toLowerCase().includes(needle)) ||
          p.compatibleModels.some((m) => m.toLowerCase().includes(needle))
      );
    }
    if (categoria) {
      const cat = categories.find((c) => c.slug === categoria);
      if (cat) list = list.filter((p) => p.categoryId === cat.id);
    }
    if (marcas.length) {
      const ids = brands.filter((b) => marcas.includes(b.slug)).map((b) => b.id);
      list = list.filter((p) => ids.includes(p.brandId));
    }
    if (modelos.length) {
      list = list.filter((p) => p.compatibleModels.some((m) => modelos.includes(m)));
    }
    if (ofertas) {
      list = list.filter((p) => p.onSale);
    }

    if (sort === "precio-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "precio-desc") list = [...list].sort((a, b) => b.price - a.price);

    return list;
  }, [q, categoria, marcas, modelos, ofertas, sort, products, categories, brands]);

  const activeFilterCount = [categoria, ofertas].filter(Boolean).length + marcas.length + modelos.length;

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Catálogo</h1>
          <p className="text-sm text-ink-500">{filtered.length} productos</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 transition-transform active:scale-95 lg:hidden"
          >
            <SlidersHorizontal size={15} />
            Filtros {activeFilterCount > 0 && `(${activeFilterCount})`}
          </button>
          <select
            value={sort}
            onChange={(e) => updateParam("sort", e.target.value === "relevancia" ? null : e.target.value)}
            className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm text-ink-700 transition-colors focus:border-brand-400 outline-none"
          >
            <option value="relevancia">Relevancia</option>
            <option value="precio-asc">Precio: menor a mayor</option>
            <option value="precio-desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
          <div className="space-y-6 rounded-[24px] border border-ink-100 bg-white p-5">
            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink-900">Categoría</h3>
              <div className="space-y-1">
                <button
                  onClick={() => updateParam("categoria", null)}
                  className={`block w-full rounded-xl px-2.5 py-2 text-left text-sm transition-all active:scale-[0.98] ${
                    !categoria ? "bg-brand-50 font-medium text-brand-600" : "text-ink-600 hover:bg-ink-50"
                  }`}
                >
                  Todas
                </button>
                {categories.map((c) => {
                  const Icon = getCategoryIcon(c.slug);
                  const active = categoria === c.slug;
                  return (
                    <button
                      key={c.id}
                      onClick={() => updateParam("categoria", active ? null : c.slug)}
                      className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-all active:scale-[0.98] ${
                        active ? "bg-brand-50 font-medium text-brand-600" : "text-ink-600 hover:bg-ink-50"
                      }`}
                    >
                      <Icon size={15} className={active ? "text-brand-600" : "text-ink-400"} />
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink-900">Marca</h3>
              <div className="space-y-1.5">
                {brands.map((b) => (
                  <label key={b.id} className="flex items-center gap-2 text-sm text-ink-600">
                    <input
                      type="checkbox"
                      checked={marcas.includes(b.slug)}
                      onChange={() => toggleParamList("marca", marcas, b.slug)}
                      className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
                    />
                    {b.name}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-sm font-semibold text-ink-900">Modelo</h3>
              <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                {models.map((m) => (
                  <label key={m} className="flex items-center gap-2 text-sm text-ink-600">
                    <input
                      type="checkbox"
                      checked={modelos.includes(m)}
                      onChange={() => toggleParamList("modelo", modelos, m)}
                      className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
                    />
                    {m}
                  </label>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-ink-600">
              <input
                type="checkbox"
                checked={ofertas}
                onChange={() => updateParam("ofertas", ofertas ? null : "1")}
                className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
              />
              <Tag size={14} className="text-ink-400" />
              Solo ofertas
            </label>

            {activeFilterCount > 0 && (
              <button
                onClick={() => setParams(new URLSearchParams(q ? { q } : {}), { replace: true })}
                className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500"
              >
                <X size={14} /> Limpiar filtros
              </button>
            )}
          </div>
        </aside>

        <div>
          <ProductGrid products={filtered} />
        </div>
      </div>
    </div>
  );
}
