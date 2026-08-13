import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronRight, Download, Store, Truck } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { formatPrice } from "../../lib/format";
import { downloadCsv } from "../../lib/csv";

interface OrderRow {
  id: string;
  order_number: string;
  contact_name: string;
  fulfillment: string;
  status: string;
  total: number;
  created_at: string;
}

const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  pagado: "Pagado",
  preparando: "Preparando",
  listo_para_recoger: "Listo para recoger",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

const STATUS_COLORS: Record<string, string> = {
  pendiente: "bg-warning-500/10 text-warning-500",
  pagado: "bg-brand-50 text-brand-600",
  preparando: "bg-brand-50 text-brand-600",
  listo_para_recoger: "bg-success-500/10 text-success-500",
  enviado: "bg-success-500/10 text-success-500",
  entregado: "bg-ink-100 text-ink-600",
  cancelado: "bg-accent-500/10 text-accent-500",
};

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("todos");

  useEffect(() => {
    supabase
      .from("orders")
      .select("id, order_number, contact_name, fulfillment, status, total, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? []);
        setLoading(false);
      });
  }, []);

  const filtered = statusFilter === "todos" ? orders : orders.filter((o) => o.status === statusFilter);

  function handleExport() {
    downloadCsv(
      "pedidos.csv",
      filtered.map((o) => ({
        numero: o.order_number,
        cliente: o.contact_name,
        entrega: o.fulfillment,
        estado: STATUS_LABELS[o.status] ?? o.status,
        total: o.total,
        fecha: new Date(o.created_at).toLocaleString("es-ES"),
      }))
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">Pedidos</h1>
          <p className="text-sm text-ink-500">{orders.length} pedidos totales</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:border-brand-400"
          >
            <Download size={16} /> Exportar CSV
          </button>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm text-ink-700"
          >
            <option value="todos">Todos los estados</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-ink-500">Cargando pedidos...</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          No hay pedidos con ese estado.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((o, i) => (
            <motion.li key={o.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Link
                to={`/admin/pedidos/${o.id}`}
                className="flex flex-wrap items-center gap-3 rounded-[18px] border border-ink-100 bg-white p-4 transition-shadow hover:shadow-md"
              >
                <span className="text-ink-400">
                  {o.fulfillment === "recogida" ? <Store size={16} /> : <Truck size={16} />}
                </span>
                <div className="min-w-[140px]">
                  <p className="font-semibold text-ink-900">{o.order_number}</p>
                  <p className="text-xs text-ink-500">{o.contact_name}</p>
                </div>
                <span className="text-xs text-ink-400">
                  {new Date(o.created_at).toLocaleDateString("es-ES", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </span>
                <span className={`ml-auto rounded-full px-3 py-1 text-xs font-medium ${STATUS_COLORS[o.status] ?? "bg-ink-100 text-ink-600"}`}>
                  {STATUS_LABELS[o.status] ?? o.status}
                </span>
                <span className="w-20 text-right font-semibold text-ink-900">{formatPrice(o.total)}</span>
                <ChevronRight size={16} className="text-ink-300" />
              </Link>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
