import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Download, FileText } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { mapInvoice, type DbInvoiceRow } from "../../lib/mapInvoice";
import { formatPrice } from "../../lib/format";
import { downloadCsv } from "../../lib/csv";
import type { Invoice } from "../../types";

export function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("invoices")
      .select("*")
      .order("sequence_number", { ascending: false })
      .then(({ data }) => {
        setInvoices((data as DbInvoiceRow[] | null)?.map(mapInvoice) ?? []);
        setLoading(false);
      });
  }, []);

  function handleExport() {
    downloadCsv(
      "facturas.csv",
      invoices.map((inv) => ({
        numero: inv.invoiceNumber,
        fecha: new Date(inv.issuedAt).toLocaleString("es-ES"),
        cliente: inv.customerName ?? "",
        nif_cliente: inv.customerNif ?? "",
        base: inv.baseAmount,
        iva: inv.vatAmount,
        total: inv.totalAmount,
        prueba: inv.isTest ? "si" : "no",
      }))
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Facturas</h1>
          <p className="text-sm text-ink-500">{invoices.length} facturas emitidas</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:border-brand-400"
        >
          <Download size={16} /> Exportar CSV
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink-500">Cargando facturas...</p>
      ) : invoices.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          Todavía no se generó ninguna factura.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[20px] border border-ink-100 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs uppercase tracking-wide text-ink-400">
                <th className="px-4 py-3">Número</th>
                <th className="px-4 py-3">Fecha</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Base</th>
                <th className="px-4 py-3">IVA</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv, i) => (
                <motion.tr
                  key={inv.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3) }}
                  className="border-b border-ink-50 last:border-0"
                >
                  <td className="px-4 py-3">
                    <Link to={`/admin/facturas/${inv.id}`} className="flex items-center gap-1.5 font-medium text-ink-900 hover:text-brand-600">
                      <FileText size={14} className="text-brand-500" /> {inv.invoiceNumber}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{new Date(inv.issuedAt).toLocaleDateString("es-ES")}</td>
                  <td className="px-4 py-3 text-ink-600">{inv.customerName ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-600">{formatPrice(inv.baseAmount)}</td>
                  <td className="px-4 py-3 text-ink-600">
                    {formatPrice(inv.vatAmount)} ({inv.vatRate}%)
                  </td>
                  <td className="px-4 py-3 font-semibold text-ink-900">{formatPrice(inv.totalAmount)}</td>
                  <td className="px-4 py-3 text-right">
                    {inv.isTest && (
                      <span className="rounded-full bg-warning-500/10 px-2 py-1 text-xs font-medium text-warning-500">Prueba</span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
