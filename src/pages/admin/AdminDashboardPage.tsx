import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Package, Receipt, TrendingUp, Wallet } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { useCatalog } from "../../context/CatalogContext";
import { isOutOfStock } from "../../lib/catalog";
import { formatPrice } from "../../lib/format";

interface OrderRow {
  id: string;
  total: number;
  status: string;
  created_at: string;
}

interface OrderItemRow {
  title: string;
  quantity: number;
}

function startOfDay(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function AdminDashboardPage() {
  const { products } = useCatalog();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [items, setItems] = useState<OrderItemRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from("orders").select("id, total, status, created_at"),
      supabase.from("order_items").select("title, quantity"),
    ]).then(([ordersRes, itemsRes]) => {
      setOrders(ordersRes.data ?? []);
      setItems(itemsRes.data ?? []);
      setLoading(false);
    });
  }, []);

  const stats = useMemo(() => {
    const now = new Date();
    const today = startOfDay(now);
    const monthStart = startOfMonth(now);

    const salesToday = orders
      .filter((o) => new Date(o.created_at) >= today)
      .reduce((sum, o) => sum + Number(o.total), 0);

    const salesMonth = orders
      .filter((o) => new Date(o.created_at) >= monthStart)
      .reduce((sum, o) => sum + Number(o.total), 0);

    const pending = orders.filter((o) => o.status === "pendiente").length;
    const avgTicket = orders.length ? orders.reduce((s, o) => s + Number(o.total), 0) / orders.length : 0;
    const outOfStock = products.filter(isOutOfStock);

    const bestSellersMap = new Map<string, number>();
    items.forEach((i) => bestSellersMap.set(i.title, (bestSellersMap.get(i.title) ?? 0) + i.quantity));
    const bestSellers = Array.from(bestSellersMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { salesToday, salesMonth, pending, avgTicket, outOfStock, bestSellers };
  }, [orders, items, products]);

  if (loading) {
    return <p className="text-sm text-ink-500">Cargando dashboard...</p>;
  }

  const cards = [
    { label: "Ventas de hoy", value: formatPrice(stats.salesToday), icon: Wallet, color: "#16a34a" },
    { label: "Ventas del mes", value: formatPrice(stats.salesMonth), icon: TrendingUp, color: "#7c3aed" },
    { label: "Pedidos pendientes", value: String(stats.pending), icon: Receipt, color: "#d97706" },
    { label: "Ticket medio", value: formatPrice(stats.avgTicket), icon: Package, color: "#2563eb" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Dashboard</h1>
        <p className="text-sm text-ink-500">Resumen general de la tienda</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c, i) => (
          <motion.div
            key={c.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-[20px] border border-ink-100 bg-white p-5"
          >
            <span
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ backgroundColor: c.color }}
            >
              <c.icon size={18} />
            </span>
            <p className="mt-3 text-2xl font-bold text-ink-900">{c.value}</p>
            <p className="text-sm text-ink-500">{c.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-[20px] border border-ink-100 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-ink-900">
            <TrendingUp size={17} /> Más vendidos
          </h2>
          {stats.bestSellers.length === 0 ? (
            <p className="text-sm text-ink-500">Todavía no hay ventas registradas.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.bestSellers.map(([title, qty]) => (
                <li key={title} className="flex items-center justify-between text-sm">
                  <span className="text-ink-700">{title}</span>
                  <span className="font-semibold text-ink-900">{qty} u.</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[20px] border border-ink-100 bg-white p-6">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-ink-900">
            <AlertTriangle size={17} className="text-warning-500" /> Sin stock
          </h2>
          {stats.outOfStock.length === 0 ? (
            <p className="text-sm text-ink-500">Todo el catálogo tiene stock disponible.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.outOfStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink-700">{p.title}</span>
                  <span className="rounded-full bg-accent-500/10 px-2 py-0.5 text-xs font-medium text-accent-500">
                    Agotado
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
