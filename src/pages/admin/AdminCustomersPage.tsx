import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, Search, User } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { formatPrice } from "../../lib/format";

interface OrderRow {
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  total: number;
  created_at: string;
}

interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastPurchase: string;
}

export function AdminCustomersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    supabase
      .from("orders")
      .select("contact_name, contact_email, contact_phone, total, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? []);
        setLoading(false);
      });
  }, []);

  const customers = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();
    for (const o of orders) {
      const existing = map.get(o.contact_email);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpent += Number(o.total);
      } else {
        map.set(o.contact_email, {
          email: o.contact_email,
          name: o.contact_name,
          phone: o.contact_phone,
          orderCount: 1,
          totalSpent: Number(o.total),
          lastPurchase: o.created_at,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const filtered = customers.filter(
    (c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink-900">Clientes</h1>
        <p className="text-sm text-ink-500">{customers.length} clientes con al menos una compra</p>
      </div>

      <div className="flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-2.5">
        <Search size={16} className="text-ink-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar por nombre o email..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
        />
      </div>

      {loading ? (
        <p className="text-sm text-ink-500">Cargando clientes...</p>
      ) : filtered.length === 0 ? (
        <p className="rounded-[20px] border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
          No hay clientes que coincidan.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((c, i) => (
            <motion.li
              key={c.email}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
              className="flex flex-wrap items-center gap-4 rounded-[18px] border border-ink-100 bg-white p-4"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <User size={17} />
              </span>
              <div className="min-w-[160px] flex-1">
                <p className="font-semibold text-ink-900">{c.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-ink-500">
                  <Mail size={12} /> {c.email}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-ink-500">
                  <Phone size={12} /> {c.phone}
                </p>
              </div>
              <div className="text-center">
                <p className="text-xs text-ink-400">Pedidos</p>
                <p className="font-semibold text-ink-900">{c.orderCount}</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-ink-400">Última compra</p>
                <p className="text-sm text-ink-700">{new Date(c.lastPurchase).toLocaleDateString("es-ES")}</p>
              </div>
              <div className="ml-auto text-right">
                <p className="text-xs text-ink-400">Total gastado</p>
                <p className="text-lg font-bold text-ink-900">{formatPrice(c.totalSpent)}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}
