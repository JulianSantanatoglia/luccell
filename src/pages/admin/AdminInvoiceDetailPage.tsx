import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import QRCode from "qrcode";
import { AlertTriangle, ArrowLeft, Printer } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { mapBusinessSettings, mapInvoice, type DbBusinessSettingsRow, type DbInvoiceRow } from "../../lib/mapInvoice";
import { formatPrice } from "../../lib/format";
import type { BusinessSettings, Invoice } from "../../types";

interface OrderItemRow {
  title: string;
  variant_color: string | null;
  unit_price: number;
  quantity: number;
}

export function AdminInvoiceDetailPage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [business, setBusiness] = useState<BusinessSettings | null>(null);
  const [items, setItems] = useState<OrderItemRow[]>([]);
  const [qrUrl, setQrUrl] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data: invoiceRow } = await supabase.from("invoices").select("*").eq("id", id).single();
      if (!invoiceRow) {
        setLoading(false);
        return;
      }
      const inv = mapInvoice(invoiceRow as DbInvoiceRow);
      setInvoice(inv);

      const [businessRes, itemsRes] = await Promise.all([
        supabase.from("business_settings").select("*").single(),
        supabase.from("order_items").select("title, variant_color, unit_price, quantity").eq("order_id", inv.orderId),
      ]);

      if (businessRes.data) setBusiness(mapBusinessSettings(businessRes.data as DbBusinessSettingsRow));
      setItems(itemsRes.data ?? []);

      // Placeholder de verificación: cuando haya integración real con Verifactu/AEAT,
      // este QR debe apuntar al formato de verificación oficial en vez de esta URL de ejemplo.
      const url = await QRCode.toDataURL(`https://luccell.es/verifactu/${inv.invoiceNumber}`, { margin: 1, width: 140 });
      setQrUrl(url);
      setLoading(false);
    })();
  }, [id]);

  if (loading) return <p className="text-sm text-ink-500">Cargando factura...</p>;
  if (!invoice || !business) return <p className="text-sm text-ink-500">No se encontró la factura.</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <Link to="/admin/facturas" className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800">
          <ArrowLeft size={15} /> Volver a facturas
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500"
        >
          <Printer size={16} /> Imprimir / Descargar PDF
        </button>
      </div>

      {invoice.isTest && (
        <div className="flex items-center gap-2 rounded-[16px] border border-warning-500/30 bg-warning-500/10 px-4 py-3 text-sm font-semibold text-warning-500 print:hidden">
          <AlertTriangle size={16} /> Documento de prueba — no tiene validez fiscal
        </div>
      )}

      <div id="invoice-doc" className="relative space-y-6 rounded-[20px] border border-ink-100 bg-white p-8">
        {invoice.isTest && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <span className="rotate-[-25deg] whitespace-nowrap text-5xl font-black text-warning-500/15">
              DOCUMENTO DE PRUEBA — SIN VALIDEZ FISCAL
            </span>
          </div>
        )}

        <div className="relative flex items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-ink-900">{business.tradeName}</h1>
            <p className="text-sm text-ink-500">{business.legalName}</p>
            <p className="text-sm text-ink-500">NIF: {business.nif}</p>
            <p className="text-sm text-ink-500">
              {business.fiscalAddress}, {business.fiscalCity} {business.fiscalZip}
            </p>
            <p className="text-sm text-ink-500">{business.email} · {business.phone}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Factura</p>
            <p className="text-lg font-bold text-ink-900">{invoice.invoiceNumber}</p>
            <p className="text-sm text-ink-500">{new Date(invoice.issuedAt).toLocaleDateString("es-ES", { dateStyle: "long" })}</p>
          </div>
        </div>

        <div className="relative border-t border-ink-100 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Cliente</p>
          <p className="text-sm text-ink-800">{invoice.customerName ?? "Consumidor final"}</p>
          {invoice.customerNif && <p className="text-sm text-ink-500">NIF: {invoice.customerNif}</p>}
        </div>

        <table className="relative w-full text-sm">
          <thead>
            <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
              <th className="py-2">Producto</th>
              <th className="py-2 text-right">Cant.</th>
              <th className="py-2 text-right">Precio</th>
              <th className="py-2 text-right">Importe</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} className="border-b border-ink-50">
                <td className="py-2 text-ink-800">
                  {item.title}
                  {item.variant_color && <span className="text-ink-400"> ({item.variant_color})</span>}
                </td>
                <td className="py-2 text-right text-ink-600">{item.quantity}</td>
                <td className="py-2 text-right text-ink-600">{formatPrice(item.unit_price)}</td>
                <td className="py-2 text-right font-medium text-ink-900">{formatPrice(item.unit_price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="relative flex items-end justify-between gap-4">
          <div className="flex flex-col items-center gap-1">
            {qrUrl && <img src={qrUrl} alt="Código QR de verificación" width={100} height={100} />}
            <p className="max-w-[120px] text-center text-[10px] text-ink-400">Verificación (placeholder de demo)</p>
          </div>

          <div className="w-56 space-y-1 text-sm">
            <div className="flex justify-between text-ink-600">
              <span>Base imponible</span>
              <span>{formatPrice(invoice.baseAmount)}</span>
            </div>
            <div className="flex justify-between text-ink-600">
              <span>IVA ({invoice.vatRate}%)</span>
              <span>{formatPrice(invoice.vatAmount)}</span>
            </div>
            <div className="flex justify-between border-t border-ink-100 pt-1 text-base font-bold text-ink-900">
              <span>Total</span>
              <span>{formatPrice(invoice.totalAmount)}</span>
            </div>
          </div>
        </div>

        <p className="relative break-all border-t border-ink-100 pt-3 text-[10px] text-ink-300">
          Hash: {invoice.hash}
        </p>
      </div>
    </div>
  );
}
