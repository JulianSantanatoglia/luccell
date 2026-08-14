import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Mail, MapPin, Phone, Store, Truck } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { formatPrice } from "../../lib/format";

interface OrderDetail {
  id: string;
  order_number: string;
  status: string;
  fulfillment: string;
  shipping_method: string | null;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  shipping_address: string | null;
  shipping_city: string | null;
  shipping_zip: string | null;
  payment_method: string;
  subtotal: number;
  shipping_cost: number;
  total: number;
  created_at: string;
}

interface OrderItem {
  id: string;
  title: string;
  variant_color: string | null;
  unit_price: number;
  quantity: number;
}

const STATUS_OPTIONS = [
  "pendiente",
  "pagado",
  "preparando",
  "listo_para_recoger",
  "enviado",
  "entregado",
  "cancelado",
];

const STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  pagado: "Pagado",
  preparando: "Preparando",
  listo_para_recoger: "Listo para recoger",
  enviado: "Enviado",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [invoiceId, setInvoiceId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [generatingInvoice, setGeneratingInvoice] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      supabase.from("orders").select("*").eq("id", id).single(),
      supabase.from("order_items").select("id, title, variant_color, unit_price, quantity").eq("order_id", id),
      supabase.from("invoices").select("id").eq("order_id", id).maybeSingle(),
    ]).then(([orderRes, itemsRes, invoiceRes]) => {
      setOrder(orderRes.data);
      setItems(itemsRes.data ?? []);
      setInvoiceId(invoiceRes.data?.id ?? null);
      setLoading(false);
    });
  }, [id]);

  async function handleGenerateInvoice() {
    if (!order) return;
    setGeneratingInvoice(true);
    const { data, error } = await supabase.rpc("generate_invoice", { p_order_id: order.id });
    if (!error && data) setInvoiceId(data.id);
    setGeneratingInvoice(false);
  }

  async function handleStatusChange(status: string) {
    if (!order) return;
    setUpdating(true);
    const { error } = await supabase.from("orders").update({ status }).eq("id", order.id);
    if (!error) setOrder({ ...order, status });
    setUpdating(false);
  }

  if (loading) return <p className="text-sm text-ink-500">Cargando pedido...</p>;
  if (!order) return <p className="text-sm text-ink-500">No se encontró el pedido.</p>;

  return (
    <div className="max-w-3xl space-y-6">
      <Link to="/admin/pedidos" className="flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-800">
        <ArrowLeft size={15} /> Volver a pedidos
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-900">{order.order_number}</h1>
          <p className="text-sm text-ink-500">
            {new Date(order.created_at).toLocaleString("es-ES", { dateStyle: "long", timeStyle: "short" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {invoiceId ? (
            <Link
              to={`/admin/facturas/${invoiceId}`}
              className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:border-brand-400"
            >
              <FileText size={15} /> Ver factura
            </Link>
          ) : (
            <button
              onClick={handleGenerateInvoice}
              disabled={generatingInvoice}
              className="flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 hover:border-brand-400 disabled:opacity-50"
            >
              <FileText size={15} /> {generatingInvoice ? "Generando..." : "Generar factura"}
            </button>
          )}
          <select
            value={order.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={updating}
            className="rounded-full border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <section className="space-y-2 rounded-[20px] border border-ink-100 bg-white p-6">
          <h2 className="mb-2 font-semibold text-ink-900">Cliente</h2>
          <p className="text-sm text-ink-700">{order.contact_name}</p>
          <p className="flex items-center gap-2 text-sm text-ink-500"><Mail size={14} /> {order.contact_email}</p>
          <p className="flex items-center gap-2 text-sm text-ink-500"><Phone size={14} /> {order.contact_phone}</p>
        </section>

        <section className="space-y-2 rounded-[20px] border border-ink-100 bg-white p-6">
          <h2 className="mb-2 flex items-center gap-2 font-semibold text-ink-900">
            {order.fulfillment === "recogida" ? <Store size={16} /> : <Truck size={16} />}
            {order.fulfillment === "recogida" ? "Recogida en tienda" : "Envío a domicilio"}
          </h2>
          {order.fulfillment === "envio" && order.shipping_address ? (
            <p className="flex items-start gap-2 text-sm text-ink-500">
              <MapPin size={14} className="mt-0.5 shrink-0" />
              {order.shipping_address}, {order.shipping_city} ({order.shipping_zip})
            </p>
          ) : (
            <p className="text-sm text-ink-500">C. del Maestro Alonso, 41, Alicante</p>
          )}
          {order.shipping_method && <p className="text-xs text-ink-400">Método: {order.shipping_method}</p>}
        </section>
      </div>

      <section className="rounded-[20px] border border-ink-100 bg-white p-6">
        <h2 className="mb-4 font-semibold text-ink-900">Productos</h2>
        <ul className="divide-y divide-ink-50">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-ink-800">{item.title}</p>
                {item.variant_color && <p className="text-xs text-ink-500">{item.variant_color}</p>}
              </div>
              <div className="flex items-center gap-4">
                <span className="text-ink-500">× {item.quantity}</span>
                <span className="w-16 text-right font-medium text-ink-900">{formatPrice(item.unit_price * item.quantity)}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-1.5 border-t border-ink-100 pt-4 text-sm">
          <div className="flex justify-between text-ink-600">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-ink-600">
            <span>Envío</span>
            <span>{order.shipping_cost === 0 ? "Gratis" : formatPrice(order.shipping_cost)}</span>
          </div>
          <div className="flex justify-between pt-1 text-base font-bold text-ink-900">
            <span>Total</span>
            <span>{formatPrice(order.total)}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
