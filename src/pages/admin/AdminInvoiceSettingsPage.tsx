import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Save, ShieldCheck, Trash2 } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { mapBusinessSettings, type DbBusinessSettingsRow } from "../../lib/mapInvoice";
import type { BusinessSettings } from "../../types";

const EMPTY: BusinessSettings = {
  legalName: "",
  tradeName: "",
  nif: "",
  fiscalAddress: "",
  fiscalCity: "",
  fiscalZip: "",
  fiscalCountry: "España",
  email: "",
  phone: "",
  vatRate: 21,
  invoiceSeries: "PRUEBA",
  isTestData: true,
};

export function AdminInvoiceSettingsPage() {
  const [settings, setSettings] = useState<BusinessSettings>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [invoiceCount, setInvoiceCount] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setLoadError(null);
    const [settingsRes, countRes] = await Promise.all([
      supabase.from("business_settings").select("*").single(),
      supabase.from("invoices").select("id", { count: "exact", head: true }),
    ]);
    if (settingsRes.error) setLoadError(settingsRes.error.message);
    if (settingsRes.data) setSettings(mapBusinessSettings(settingsRes.data as DbBusinessSettingsRow));
    setInvoiceCount(countRes.count ?? 0);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    await supabase
      .from("business_settings")
      .update({
        legal_name: settings.legalName,
        trade_name: settings.tradeName,
        nif: settings.nif,
        fiscal_address: settings.fiscalAddress,
        fiscal_city: settings.fiscalCity,
        fiscal_zip: settings.fiscalZip,
        fiscal_country: settings.fiscalCountry,
        email: settings.email,
        phone: settings.phone,
        vat_rate: settings.vatRate,
        invoice_series: settings.invoiceSeries,
        is_test_data: settings.isTestData,
        updated_at: new Date().toISOString(),
      })
      .eq("id", true);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function handleReset() {
    if (
      !confirm(
        `Esto borra las ${invoiceCount} facturas actuales y reinicia la numeración desde 1. No se puede deshacer. ¿Continuar?`
      )
    )
      return;
    setResetting(true);
    const { error } = await supabase.rpc("reset_invoices");
    if (error) alert("No se pudo restablecer la facturación.");
    await load();
    setResetting(false);
  }

  if (loading) return <p className="text-sm text-ink-500">Cargando configuración...</p>;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Facturación</h1>
        <p className="text-sm text-ink-500">Datos fiscales del negocio usados en cada factura</p>
      </div>

      {loadError && (
        <p className="rounded-[16px] border border-accent-500/30 bg-accent-500/5 px-4 py-3 text-sm text-accent-500">
          No se pudo cargar la configuración: {loadError}
        </p>
      )}

      {settings.isTestData && (
        <div className="flex items-start gap-3 rounded-[20px] border border-warning-500/30 bg-warning-500/10 p-4 text-sm text-warning-500">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Estás usando datos de prueba (ficticios)</p>
            <p className="mt-1 text-warning-500/90">
              Todas las facturas generadas ahora se marcan como "documento de prueba, sin validez fiscal". Antes de
              usar esto con clientes reales, cargá el NIF y los datos reales del negocio, desmarcá "datos de prueba"
              abajo, y considerá restablecer la numeración.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Razón social" value={settings.legalName} onChange={(v) => setSettings((s) => ({ ...s, legalName: v }))} required />
          <Field label="Nombre comercial" value={settings.tradeName} onChange={(v) => setSettings((s) => ({ ...s, tradeName: v }))} required />
          <Field label="NIF/CIF" value={settings.nif} onChange={(v) => setSettings((s) => ({ ...s, nif: v }))} required />
          <Field label="Email de facturación" value={settings.email} type="email" onChange={(v) => setSettings((s) => ({ ...s, email: v }))} required />
          <Field label="Teléfono" value={settings.phone} onChange={(v) => setSettings((s) => ({ ...s, phone: v }))} required />
          <Field label="Serie de factura" value={settings.invoiceSeries} onChange={(v) => setSettings((s) => ({ ...s, invoiceSeries: v.toUpperCase() }))} required />
          <Field label="Dirección fiscal" value={settings.fiscalAddress} onChange={(v) => setSettings((s) => ({ ...s, fiscalAddress: v }))} required className="sm:col-span-2" />
          <Field label="Ciudad" value={settings.fiscalCity} onChange={(v) => setSettings((s) => ({ ...s, fiscalCity: v }))} required />
          <Field label="Código postal" value={settings.fiscalZip} onChange={(v) => setSettings((s) => ({ ...s, fiscalZip: v }))} required />
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-ink-700">IVA (%)</span>
            <input
              type="number"
              step="0.01"
              value={settings.vatRate}
              onChange={(e) => setSettings((s) => ({ ...s, vatRate: Number(e.target.value) }))}
              className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
            />
          </label>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input
            type="checkbox"
            checked={settings.isTestData}
            onChange={(e) => setSettings((s) => ({ ...s, isTestData: e.target.checked }))}
            className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-400"
          />
          Datos de prueba (marca las facturas como no válidas fiscalmente)
        </label>

        <div className="flex items-center gap-3">
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
          >
            <Save size={16} /> {saving ? "Guardando..." : "Guardar"}
          </motion.button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm font-medium text-success-500">
              <ShieldCheck size={15} /> Guardado
            </span>
          )}
        </div>
      </form>

      <section className="space-y-3 rounded-[20px] border border-accent-500/30 bg-accent-500/5 p-6">
        <h2 className="font-semibold text-ink-900">Restablecer facturación</h2>
        <p className="text-sm text-ink-600">
          Borra las {invoiceCount} facturas generadas hasta ahora y reinicia la numeración desde 1. Usalo cuando
          pases de datos de prueba a datos reales, antes de emitir tu primera factura real.
        </p>
        <button
          onClick={handleReset}
          disabled={resetting || invoiceCount === 0}
          className="flex items-center gap-2 rounded-full border border-accent-500 px-5 py-2.5 text-sm font-semibold text-accent-500 hover:bg-accent-500/10 disabled:opacity-50"
        >
          <Trash2 size={15} /> {resetting ? "Restableciendo..." : `Borrar ${invoiceCount} facturas y reiniciar numeración`}
        </button>
      </section>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm ${className}`}>
      <span className="font-medium text-ink-700">{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none focus:border-brand-400"
      />
    </label>
  );
}
