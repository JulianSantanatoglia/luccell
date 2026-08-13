import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Save, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useCatalog } from "../../context/CatalogContext";
import { mapProduct, type DbProductRow } from "../../lib/mapProduct";
import { slugify } from "../../lib/slug";
import type { IllustrationKind, Variant } from "../../types";

const ILLUSTRATION_OPTIONS: { value: IllustrationKind; label: string }[] = [
  { value: "case", label: "Carcasa" },
  { value: "case-clear", label: "Carcasa transparente" },
  { value: "screen-glass", label: "Protector de cristal" },
  { value: "screen-hydrogel", label: "Protector de hidrogel" },
  { value: "plotter", label: "Plotter / vinilo" },
  { value: "charger-wall", label: "Cargador de pared" },
  { value: "charger-wireless", label: "Cargador inalámbrico" },
  { value: "cable-lightning", label: "Cable Lightning" },
  { value: "cable-usbc", label: "Cable USB-C" },
  { value: "earbuds-tws", label: "Auriculares TWS" },
  { value: "earbuds-wired", label: "Auriculares con cable" },
  { value: "stand-car", label: "Soporte de coche" },
  { value: "stand-desk", label: "Soporte de escritorio" },
  { value: "popsocket", label: "PopSocket" },
  { value: "pack", label: "Pack promocional" },
];

interface DraftVariant extends Variant {
  isNew?: boolean;
}

interface FormState {
  title: string;
  slug: string;
  description: string;
  categoryId: string;
  brandId: string;
  price: string;
  compareAtPrice: string;
  illustration: IllustrationKind;
  compatibleModels: string;
  tags: string;
  featured: boolean;
  bestSeller: boolean;
  onSale: boolean;
  active: boolean;
}

const EMPTY_FORM: FormState = {
  title: "",
  slug: "",
  description: "",
  categoryId: "",
  brandId: "",
  price: "",
  compareAtPrice: "",
  illustration: "case",
  compatibleModels: "",
  tags: "",
  featured: false,
  bestSeller: false,
  onSale: false,
  active: true,
};

function emptyVariant(): DraftVariant {
  return { id: crypto.randomUUID(), color: "", colorHex: "#111827", compatibleModel: undefined, sku: "", stock: 0, isNew: true };
}

export function AdminProductFormPage() {
  const { id } = useParams();
  const isNew = !id || id === "nuevo";
  const navigate = useNavigate();
  const { categories, brands, refresh } = useCatalog();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [variants, setVariants] = useState<DraftVariant[]>([emptyVariant()]);
  const [removedVariantIds, setRemovedVariantIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  useEffect(() => {
    if (isNew) return;
    supabase
      .from("products")
      .select("*, product_variants(*)")
      .eq("id", id)
      .single()
      .then(({ data }) => {
        if (!data) return;
        const product = mapProduct(data as DbProductRow);
        setForm({
          title: product.title,
          slug: product.slug,
          description: product.description,
          categoryId: product.categoryId,
          brandId: product.brandId,
          price: String(product.price),
          compareAtPrice: product.compareAtPrice != null ? String(product.compareAtPrice) : "",
          illustration: product.illustration,
          compatibleModels: product.compatibleModels.join(", "),
          tags: product.tags.join(", "),
          featured: product.featured ?? false,
          bestSeller: product.bestSeller ?? false,
          onSale: product.onSale ?? false,
          active: product.active,
        });
        setVariants(product.variants.length ? product.variants : [emptyVariant()]);
        setSlugTouched(true);
        setLoading(false);
      });
  }, [id, isNew]);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (key === "title" && !slugTouched) {
      setForm((f) => ({ ...f, slug: slugify(value as string) }));
    }
  }

  function updateVariant(variantId: string, patch: Partial<DraftVariant>) {
    setVariants((vs) => vs.map((v) => (v.id === variantId ? { ...v, ...patch } : v)));
  }

  function addVariant() {
    setVariants((vs) => [...vs, emptyVariant()]);
  }

  function removeVariant(variantId: string, isVariantNew?: boolean) {
    if (!isVariantNew) setRemovedVariantIds((ids) => [...ids, variantId]);
    setVariants((vs) => vs.filter((v) => v.id !== variantId));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title,
      slug: form.slug,
      description: form.description,
      category_id: form.categoryId,
      brand_id: form.brandId,
      price: Number(form.price),
      compare_at_price: form.compareAtPrice ? Number(form.compareAtPrice) : null,
      illustration: form.illustration,
      compatible_models: form.compatibleModels.split(",").map((s) => s.trim()).filter(Boolean),
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      featured: form.featured,
      best_seller: form.bestSeller,
      on_sale: form.onSale,
      active: form.active,
    };

    let productId = id;

    if (isNew) {
      const { data, error: insertError } = await supabase.from("products").insert(payload).select("id").single();
      if (insertError || !data) {
        setError("No se pudo crear el producto. Verificá que el slug no esté repetido.");
        setSaving(false);
        return;
      }
      productId = data.id;
    } else {
      const { error: updateError } = await supabase.from("products").update(payload).eq("id", id);
      if (updateError) {
        setError("No se pudo guardar el producto.");
        setSaving(false);
        return;
      }
    }

    if (removedVariantIds.length) {
      await supabase.from("product_variants").delete().in("id", removedVariantIds);
    }

    for (const v of variants) {
      const variantPayload = {
        product_id: productId,
        color: v.color,
        color_hex: v.colorHex,
        compatible_model: v.compatibleModel || null,
        sku: v.sku,
        stock: v.stock,
      };
      if (v.isNew) {
        await supabase.from("product_variants").insert(variantPayload);
      } else {
        await supabase.from("product_variants").update(variantPayload).eq("id", v.id);
      }
    }

    await refresh();
    setSaving(false);
    navigate("/admin/productos");
  }

  if (loading) return <p className="text-sm text-ink-500">Cargando producto...</p>;

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">{isNew ? "Nuevo producto" : "Editar producto"}</h1>
      </div>

      {error && <p className="rounded-xl bg-accent-500/10 px-4 py-2.5 text-sm text-accent-500">{error}</p>}

      <section className="space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Título" value={form.title} onChange={(v) => updateField("title", v)} required />
          <Field
            label="Slug"
            value={form.slug}
            onChange={(v) => {
              setSlugTouched(true);
              updateField("slug", v);
            }}
            required
          />
        </div>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-ink-700">Descripción</span>
          <textarea
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            rows={3}
            className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink-700">Categoría</span>
            <select
              value={form.categoryId}
              onChange={(e) => updateField("categoryId", e.target.value)}
              required
              className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
            >
              <option value="" disabled>Elegir...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink-700">Marca</span>
            <select
              value={form.brandId}
              onChange={(e) => updateField("brandId", e.target.value)}
              required
              className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
            >
              <option value="" disabled>Elegir...</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-ink-700">Ilustración</span>
          <select
            value={form.illustration}
            onChange={(e) => updateField("illustration", e.target.value as IllustrationKind)}
            className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
          >
            {ILLUSTRATION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Modelos compatibles (separados por coma)" value={form.compatibleModels} onChange={(v) => updateField("compatibleModels", v)} />
          <Field label="Tags (separados por coma)" value={form.tags} onChange={(v) => updateField("tags", v)} />
        </div>
      </section>

      <section className="space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
        <h2 className="font-semibold text-ink-900">Precio y visibilidad</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Precio (€)" type="number" step="0.01" value={form.price} onChange={(v) => updateField("price", v)} required />
          <Field label="Precio anterior (€, opcional)" type="number" step="0.01" value={form.compareAtPrice} onChange={(v) => updateField("compareAtPrice", v)} />
        </div>
        <div className="flex flex-wrap gap-4">
          <Checkbox label="Destacado" checked={form.featured} onChange={(v) => updateField("featured", v)} />
          <Checkbox label="Más vendido" checked={form.bestSeller} onChange={(v) => updateField("bestSeller", v)} />
          <Checkbox label="En oferta" checked={form.onSale} onChange={(v) => updateField("onSale", v)} />
          <Checkbox label="Activo (visible en la tienda)" checked={form.active} onChange={(v) => updateField("active", v)} />
        </div>
      </section>

      <section className="space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink-900">Variantes</h2>
          <button type="button" onClick={addVariant} className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-500">
            <Plus size={15} /> Agregar variante
          </button>
        </div>

        <div className="space-y-3">
          {variants.map((v) => (
            <motion.div key={v.id} layout className="grid grid-cols-2 gap-2 rounded-xl border border-ink-100 p-3 sm:grid-cols-6">
              <input
                value={v.color}
                onChange={(e) => updateVariant(v.id, { color: e.target.value })}
                placeholder="Color"
                className="rounded-lg border border-ink-200 px-2.5 py-2 text-sm outline-none focus:border-brand-400"
              />
              <input
                type="color"
                value={v.colorHex}
                onChange={(e) => updateVariant(v.id, { colorHex: e.target.value })}
                className="h-full w-full rounded-lg border border-ink-200"
              />
              <input
                value={v.compatibleModel ?? ""}
                onChange={(e) => updateVariant(v.id, { compatibleModel: e.target.value || undefined })}
                placeholder="Modelo (opcional)"
                className="rounded-lg border border-ink-200 px-2.5 py-2 text-sm outline-none focus:border-brand-400"
              />
              <input
                value={v.sku}
                onChange={(e) => updateVariant(v.id, { sku: e.target.value })}
                placeholder="SKU"
                className="rounded-lg border border-ink-200 px-2.5 py-2 text-sm outline-none focus:border-brand-400"
              />
              <input
                type="number"
                value={v.stock}
                onChange={(e) => updateVariant(v.id, { stock: Number(e.target.value) })}
                placeholder="Stock"
                className="rounded-lg border border-ink-200 px-2.5 py-2 text-sm outline-none focus:border-brand-400"
              />
              <button
                type="button"
                onClick={() => removeVariant(v.id, v.isNew)}
                className="flex items-center justify-center rounded-lg text-ink-400 hover:text-accent-500"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      <div className="flex gap-3">
        <motion.button
          type="submit"
          disabled={saving}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
        >
          <Save size={16} /> {saving ? "Guardando..." : "Guardar producto"}
        </motion.button>
        <button
          type="button"
          onClick={() => navigate("/admin/productos")}
          className="rounded-full border border-ink-200 px-6 py-3 text-sm font-medium text-ink-700"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  step,
  required,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium text-ink-700">{label}</span>
      <input
        type={type}
        step={step}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
      />
    </label>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
      />
      {label}
    </label>
  );
}
