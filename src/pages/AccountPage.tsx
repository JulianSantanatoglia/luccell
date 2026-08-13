import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogOut, Package, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { formatPrice } from "../lib/format";

interface OrderRow {
  id: string;
  order_number: string;
  status: string;
  fulfillment: string;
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

export function AccountPage() {
  const { user, loading, signOut } = useAuth();
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("id, order_number, status, fulfillment, total, created_at")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setOrders(data ?? []);
        setOrdersLoading(false);
      });
  }, [user]);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="container-page py-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <User size={22} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-ink-900">
              {(user.user_metadata?.full_name as string) || "Mi cuenta"}
            </h1>
            <p className="text-sm text-ink-500">{user.email}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex items-center gap-1.5 rounded-full border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 transition-transform active:scale-95"
        >
          <LogOut size={15} /> Cerrar sesión
        </button>
      </div>

      <section className="mt-10">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-ink-900">
          <Package size={18} /> Mis pedidos
        </h2>

        {ordersLoading ? (
          <p className="text-sm text-ink-500">Cargando pedidos...</p>
        ) : orders.length === 0 ? (
          <p className="rounded-[24px] border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
            Todavía no hiciste ningún pedido.
          </p>
        ) : (
          <ul className="space-y-3">
            {orders.map((order, i) => (
              <motion.li
                key={order.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ink-100 bg-white p-4"
              >
                <div>
                  <p className="font-semibold text-ink-900">{order.order_number}</p>
                  <p className="text-xs text-ink-500">
                    {new Date(order.created_at).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })}
                  </p>
                </div>
                <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-600">
                  {STATUS_LABELS[order.status] ?? order.status}
                </span>
                <span className="font-semibold text-ink-900">{formatPrice(order.total)}</span>
              </motion.li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
