import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useCatalog } from "../../context/CatalogContext";
import { slugify } from "../../lib/slug";

export function AdminCatalogSettingsPage() {
  const { categories, brands, refresh } = useCatalog();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Categorías y marcas</h1>
        <p className="text-sm text-ink-500">Se usan para organizar y filtrar el catálogo</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoriesPanel categories={categories} onChange={refresh} />
        <BrandsPanel brands={brands} onChange={refresh} />
      </div>
    </div>
  );
}

function CategoriesPanel({
  categories,
  onChange,
}: {
  categories: { id: string; slug: string; name: string; color: string }[];
  onChange: () => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#7c3aed");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error: insertError } = await supabase.from("categories").insert({ name, slug: slugify(name), color });
    if (insertError) {
      setError(insertError.code === "23505" ? "Ya existe una categoría con ese nombre." : "No se pudo crear.");
    } else {
      setName("");
      await onChange();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta categoría?")) return;
    setBusyId(id);
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) alert("No se puede eliminar: hay productos usando esta categoría.");
    await onChange();
    setBusyId(null);
  }

  return (
    <section className="space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
      <h2 className="font-semibold text-ink-900">Categorías</h2>
      <ul className="space-y-2">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3 py-2 text-sm">
            <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
            <span className="flex-1 text-ink-800">{c.name}</span>
            <button
              onClick={() => handleDelete(c.id)}
              disabled={busyId === c.id}
              className="text-ink-400 hover:text-accent-500"
              aria-label="Eliminar"
            >
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleCreate} className="flex items-center gap-2">
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="h-9 w-9 shrink-0 rounded-lg border border-ink-200"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nueva categoría"
          required
          className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
        />
        <button
          type="submit"
          disabled={saving}
          className="flex shrink-0 items-center justify-center rounded-lg bg-brand-600 p-2 text-white disabled:opacity-60"
        >
          <Plus size={16} />
        </button>
      </form>
      {error && <p className="text-sm text-accent-500">{error}</p>}
    </section>
  );
}

function BrandsPanel({
  brands,
  onChange,
}: {
  brands: { id: string; slug: string; name: string }[];
  onChange: () => Promise<void>;
}) {
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error: insertError } = await supabase.from("brands").insert({ name, slug: slugify(name) });
    if (insertError) {
      setError(insertError.code === "23505" ? "Ya existe una marca con ese nombre." : "No se pudo crear.");
    } else {
      setName("");
      await onChange();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta marca?")) return;
    setBusyId(id);
    const { error } = await supabase.from("brands").delete().eq("id", id);
    if (error) alert("No se puede eliminar: hay productos usando esta marca.");
    await onChange();
    setBusyId(null);
  }

  return (
    <section className="space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
      <h2 className="font-semibold text-ink-900">Marcas</h2>
      <ul className="space-y-2">
        {brands.map((b) => (
          <li key={b.id} className="flex items-center gap-3 rounded-xl border border-ink-100 px-3 py-2 text-sm">
            <span className="flex-1 text-ink-800">{b.name}</span>
            <button
              onClick={() => handleDelete(b.id)}
              disabled={busyId === b.id}
              className="text-ink-400 hover:text-accent-500"
              aria-label="Eliminar"
            >
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleCreate} className="flex items-center gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nueva marca"
          required
          className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
        />
        <button
          type="submit"
          disabled={saving}
          className="flex shrink-0 items-center justify-center rounded-lg bg-brand-600 p-2 text-white disabled:opacity-60"
        >
          <Plus size={16} />
        </button>
      </form>
      {error && <p className="text-sm text-accent-500">{error}</p>}
    </section>
  );
}
