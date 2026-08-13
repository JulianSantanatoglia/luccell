import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Plus, Tag, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { formatPrice } from "../../lib/format";

interface CouponRow {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed";
  discount_value: number;
  min_subtotal: number;
  expires_at: string | null;
  active: boolean;
  usage_limit: number | null;
  times_used: number;
}

const EMPTY = {
  code: "",
  discountType: "percentage" as "percentage" | "fixed",
  discountValue: "10",
  minSubtotal: "0",
  expiresAt: "",
  usageLimit: "",
};

export function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const { data, error: loadError } = await supabase.from("coupons").select("*").order("code");
    if (loadError) setError(loadError.message);
    setCoupons(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error: insertError } = await supabase.from("coupons").insert({
      code: form.code.trim().toUpperCase(),
      discount_type: form.discountType,
      discount_value: Number(form.discountValue),
      min_subtotal: Number(form.minSubtotal || 0),
      expires_at: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
      usage_limit: form.usageLimit ? Number(form.usageLimit) : null,
    });
    if (insertError) {
      setError(insertError.code === "23505" ? "Ese código ya existe." : "No se pudo crear el cupón.");
    } else {
      setForm(EMPTY);
      await load();
    }
    setSaving(false);
  }

  async function toggleActive(coupon: CouponRow) {
    setBusyId(coupon.id);
    await supabase.from("coupons").update({ active: !coupon.active }).eq("id", coupon.id);
    await load();
    setBusyId(null);
  }

  async function handleDelete(coupon: CouponRow) {
    if (!confirm(`¿Eliminar el cupón "${coupon.code}"?`)) return;
    setBusyId(coupon.id);
    await supabase.from("coupons").delete().eq("id", coupon.id);
    await load();
    setBusyId(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Cupones</h1>
        <p className="text-sm text-ink-500">Descuentos aplicables en el checkout</p>
      </div>

      <form onSubmit={handleCreate} className="grid gap-3 rounded-[20px] border border-ink-100 bg-white p-6 sm:grid-cols-6">
        <input
          value={form.code}
          onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
          placeholder="CÓDIGO"
          required
          className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm uppercase outline-none focus:border-brand-400 sm:col-span-2"
        />
        <select
          value={form.discountType}
          onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value as "percentage" | "fixed" }))}
          className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400"
        >
          <option value="percentage">% Porcentaje</option>
          <option value="fixed">€ Fijo</option>
        </select>
        <input
          type="number"
          step="0.01"
          value={form.discountValue}
          onChange={(e) => setForm((f) => ({ ...f, discountValue: e.target.value }))}
          placeholder="Valor"
          required
          className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400"
        />
        <input
          type="number"
          step="0.01"
          value={form.minSubtotal}
          onChange={(e) => setForm((f) => ({ ...f, minSubtotal: e.target.value }))}
          placeholder="Mínimo (€)"
          className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400"
        />
        <input
          type="date"
          value={form.expiresAt}
          onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
          className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400"
        />
        <input
          type="number"
          value={form.usageLimit}
          onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
          placeholder="Límite de usos"
          className="rounded-xl border border-ink-200 px-3 py-2.5 text-sm outline-none focus:border-brand-400"
        />
        <motion.button
          type="submit"
          disabled={saving}
          whileTap={{ scale: 0.97 }}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60 sm:col-span-2"
        >
          <Plus size={16} /> Crear cupón
        </motion.button>
        {error && <p className="text-sm text-accent-500 sm:col-span-6">{error}</p>}
      </form>

      {loading ? (
        <p className="text-sm text-ink-500">Cargando cupones...</p>
      ) : coupons.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          Todavía no creaste ningún cupón.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-ink-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
                <th className="px-4 py-3">Código</th>
                <th className="px-4 py-3">Descuento</th>
                <th className="px-4 py-3">Mínimo</th>
                <th className="px-4 py-3">Vence</th>
                <th className="px-4 py-3">Usos</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.id} className="border-b border-ink-50 last:border-0">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-1.5 font-medium text-ink-900">
                      <Tag size={14} className="text-brand-500" /> {c.code}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-700">
                    {c.discount_type === "percentage" ? `${c.discount_value}%` : formatPrice(c.discount_value)}
                  </td>
                  <td className="px-4 py-3 text-ink-600">{c.min_subtotal > 0 ? formatPrice(c.min_subtotal) : "—"}</td>
                  <td className="px-4 py-3 text-ink-600">
                    {c.expires_at ? new Date(c.expires_at).toLocaleDateString("es-ES") : "Sin vencimiento"}
                  </td>
                  <td className="px-4 py-3 text-ink-600">
                    {c.times_used}
                    {c.usage_limit ? ` / ${c.usage_limit}` : ""}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => toggleActive(c)}
                      disabled={busyId === c.id}
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        c.active ? "bg-success-500/10 text-success-500" : "bg-ink-100 text-ink-500"
                      }`}
                    >
                      {c.active ? "Activo" : "Inactivo"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(c)}
                      disabled={busyId === c.id}
                      className="text-ink-400 hover:text-accent-500"
                      aria-label="Eliminar"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
