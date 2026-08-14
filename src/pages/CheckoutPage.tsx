import { type FormEvent, useMemo, useState, type ReactNode } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, CreditCard, Fingerprint, Lock, ShieldCheck, Store, Tag, Truck, Wallet, X, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import { formatPrice } from "../lib/format";
import type { Coupon, FulfillmentMethod } from "../types";

const FREE_SHIPPING_THRESHOLD = 40;
const SHIPPING_RATES = { estandar: 3.99, urgente: 6.99 } as const;

export function CheckoutPage() {
  const { lines, subtotal, clear } = useCart();
  const { products } = useCatalog();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>("envio");
  const [shippingMethod, setShippingMethod] = useState<keyof typeof SHIPPING_RATES>("estandar");
  const [paymentMethod, setPaymentMethod] = useState<"tarjeta" | "apple-pay" | "google-pay">("tarjeta");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const shippingCost = useMemo(() => {
    if (fulfillment === "recogida") return 0;
    if (shippingMethod === "estandar" && subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
    return SHIPPING_RATES[shippingMethod];
  }, [fulfillment, shippingMethod, subtotal]);

  const discountAmount = useMemo(() => {
    if (!coupon) return 0;
    const raw = coupon.discountType === "percentage" ? (subtotal * coupon.discountValue) / 100 : coupon.discountValue;
    return Math.min(raw, subtotal);
  }, [coupon, subtotal]);

  const total = Math.max(0, subtotal - discountAmount + shippingCost);

  async function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCheckingCoupon(true);
    setCouponError(null);

    const { data, error } = await supabase.from("coupons").select("*").eq("code", code).eq("active", true).maybeSingle();

    if (error || !data) {
      setCouponError("Cupón no válido.");
      setCoupon(null);
      setCheckingCoupon(false);
      return;
    }
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      setCouponError("Este cupón venció.");
      setCoupon(null);
      setCheckingCoupon(false);
      return;
    }
    if (data.usage_limit != null && data.times_used >= data.usage_limit) {
      setCouponError("Este cupón alcanzó su límite de usos.");
      setCoupon(null);
      setCheckingCoupon(false);
      return;
    }
    if (subtotal < Number(data.min_subtotal)) {
      setCouponError(`Necesitás un mínimo de ${formatPrice(Number(data.min_subtotal))} para usar este cupón.`);
      setCoupon(null);
      setCheckingCoupon(false);
      return;
    }

    setCoupon({
      id: data.id,
      code: data.code,
      discountType: data.discount_type,
      discountValue: Number(data.discount_value),
      minSubtotal: Number(data.min_subtotal),
      expiresAt: data.expires_at,
      active: data.active,
      usageLimit: data.usage_limit,
      timesUsed: data.times_used,
    });
    setCheckingCoupon(false);
  }

  function handleRemoveCoupon() {
    setCoupon(null);
    setCouponInput("");
    setCouponError(null);
  }

  // El guard de carrito vacío no debe dispararse tras confirmar el pedido,
  // aunque clear() vacíe el carrito antes de que la navegación surta efecto.
  if (lines.length === 0 && !orderPlaced) {
    return <Navigate to="/carrito" replace />;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const orderNumber = `LUC-${Math.floor(100000 + Math.random() * 900000)}`;

    const orderId = crypto.randomUUID();

    const { error: orderError } = await supabase.from("orders").insert({
      id: orderId,
      order_number: orderNumber,
      customer_id: user?.id ?? null,
      status: "pendiente",
      fulfillment,
      shipping_method: fulfillment === "envio" ? shippingMethod : null,
      contact_name: form.get("nombre") as string,
      contact_email: form.get("email") as string,
      contact_phone: form.get("telefono") as string,
      shipping_address: fulfillment === "envio" ? (form.get("direccion") as string) : null,
      shipping_city: fulfillment === "envio" ? (form.get("ciudad") as string) : null,
      shipping_zip: fulfillment === "envio" ? (form.get("cp") as string) : null,
      payment_method: paymentMethod,
      subtotal,
      shipping_cost: shippingCost,
      discount_amount: discountAmount,
      coupon_code: coupon?.code ?? null,
      customer_nif: (form.get("nif") as string) || null,
      total,
    });

    if (orderError) {
      setSubmitError("No pudimos registrar el pedido. Probá de nuevo en unos segundos.");
      setSubmitting(false);
      return;
    }

    const orderItems = lines.map((line) => {
      const product = products.find((p) => p.id === line.productId);
      const variant = product?.variants.find((v) => v.id === line.variantId);
      return {
        order_id: orderId,
        product_id: line.productId,
        variant_id: line.variantId,
        title: product?.title ?? "",
        variant_color: variant?.color ?? null,
        unit_price: product?.price ?? 0,
        quantity: line.quantity,
      };
    });

    const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
    if (itemsError) {
      setSubmitError("El pedido se creó pero hubo un problema guardando los productos. Contactanos con tu número de pedido.");
      setSubmitting(false);
      return;
    }

    await Promise.all(
      lines.map((line) => supabase.rpc("decrement_variant_stock", { p_variant_id: line.variantId, p_quantity: line.quantity }))
    );

    if (coupon) {
      await supabase.rpc("increment_coupon_usage", { p_code: coupon.code });
    }

    // La factura no debe bloquear la confirmación del pedido si falla:
    // el pedido ya está guardado, y siempre se puede generar después desde el admin.
    await supabase.rpc("generate_invoice", { p_order_id: orderId }).then(
      () => {},
      () => {}
    );

    setOrderPlaced(true);
    clear();
    navigate("/pedido-confirmado", { state: { orderNumber, fulfillment, total } });
  }

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink-900">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="rounded-[24px] border border-ink-100 bg-white p-6">
            <h2 className="mb-4 font-semibold text-ink-900">Contacto</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre completo" name="nombre" required />
              <Field label="Teléfono" name="telefono" type="tel" required />
              <Field label="Email" name="email" type="email" required className="sm:col-span-2" />
              <Field label="NIF/CIF (opcional, para factura completa)" name="nif" className="sm:col-span-2" />
            </div>
          </section>

          <section className="rounded-[24px] border border-ink-100 bg-white p-6">
            <h2 className="mb-4 font-semibold text-ink-900">Entrega</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <FulfillmentOption
                icon={<Truck size={18} />}
                label="Envío a domicilio"
                description="Recíbelo en tu dirección"
                selected={fulfillment === "envio"}
                onSelect={() => setFulfillment("envio")}
              />
              <FulfillmentOption
                icon={<Store size={18} />}
                label="Recogida en tienda"
                description="C. del Maestro Alonso, 41, Alicante"
                selected={fulfillment === "recogida"}
                onSelect={() => setFulfillment("recogida")}
              />
            </div>

            {fulfillment === "envio" ? (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.25 }}
                className="mt-5 space-y-4 overflow-hidden"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Dirección" name="direccion" required className="sm:col-span-2" />
                  <Field label="Ciudad" name="ciudad" required />
                  <Field label="Código postal" name="cp" required />
                </div>

                <div>
                  <h3 className="mb-2 text-sm font-semibold text-ink-900">Método de envío</h3>
                  <div className="space-y-2">
                    <ShippingOption
                      icon={<Truck size={16} />}
                      label="Estándar (2-4 días)"
                      price={subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_RATES.estandar}
                      selected={shippingMethod === "estandar"}
                      onSelect={() => setShippingMethod("estandar")}
                    />
                    <ShippingOption
                      icon={<Zap size={16} />}
                      label="Urgente (24h)"
                      price={SHIPPING_RATES.urgente}
                      selected={shippingMethod === "urgente"}
                      onSelect={() => setShippingMethod("urgente")}
                    />
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                transition={{ duration: 0.25 }}
                className="mt-5 flex items-center gap-2 overflow-hidden rounded-xl bg-ink-50 p-3 text-sm text-ink-600"
              >
                <ShieldCheck size={16} className="shrink-0 text-brand-500" />
                Te avisaremos por email y SMS en cuanto tu pedido esté listo para recoger.
              </motion.p>
            )}
          </section>

          <section className="rounded-[24px] border border-ink-100 bg-white p-6">
            <h2 className="mb-4 font-semibold text-ink-900">Pago</h2>
            <div className="space-y-2">
              <PaymentOption
                icon={<CreditCard size={18} />}
                label="Tarjeta de crédito o débito"
                selected={paymentMethod === "tarjeta"}
                onSelect={() => setPaymentMethod("tarjeta")}
              />
              <PaymentOption
                icon={<Fingerprint size={18} />}
                label="Apple Pay"
                selected={paymentMethod === "apple-pay"}
                onSelect={() => setPaymentMethod("apple-pay")}
              />
              <PaymentOption
                icon={<Wallet size={18} />}
                label="Google Pay"
                selected={paymentMethod === "google-pay"}
                onSelect={() => setPaymentMethod("google-pay")}
              />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-400">
              <Lock size={12} /> Procesado de forma segura mediante Stripe. (Simulación — sin cobro real en esta demo)
            </p>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-[24px] border border-ink-100 bg-white p-6">
          <h2 className="font-semibold text-ink-900">Resumen del pedido</h2>
          <ul className="space-y-2 text-sm text-ink-600">
            {lines.map((line) => {
              const product = products.find((p) => p.id === line.productId);
              if (!product) return null;
              return (
                <li key={`${line.productId}-${line.variantId}`} className="flex justify-between">
                  <span className="truncate pr-2">
                    {product.title} × {line.quantity}
                  </span>
                  <span className="shrink-0">{formatPrice(product.price * line.quantity)}</span>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-ink-100 pt-3">
            {coupon ? (
              <div className="flex items-center justify-between rounded-xl bg-success-500/10 px-3 py-2 text-sm">
                <span className="flex items-center gap-1.5 font-medium text-success-500">
                  <Tag size={14} /> {coupon.code}
                </span>
                <button type="button" onClick={handleRemoveCoupon} className="text-ink-400 hover:text-accent-500">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div>
                <div className="flex gap-2">
                  <input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Código de cupón"
                    className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={checkingCoupon || !couponInput.trim()}
                    className="shrink-0 rounded-xl bg-ink-100 px-3 py-2 text-sm font-medium text-ink-700 disabled:opacity-50"
                  >
                    {checkingCoupon ? "..." : <Check size={16} />}
                  </button>
                </div>
                {couponError && <p className="mt-1.5 text-xs text-accent-500">{couponError}</p>}
              </div>
            )}
          </div>

          <div className="space-y-1.5 border-t border-ink-100 pt-3 text-sm">
            <div className="flex justify-between text-ink-600">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-success-500">
                <span>Descuento</span>
                <span>−{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-ink-600">
              <span>Envío</span>
              <span>{shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}</span>
            </div>
            <div className="flex justify-between pt-1 text-base font-bold text-ink-900">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {submitError && <p className="text-sm text-accent-500">{submitError}</p>}

          <motion.button
            type="submit"
            disabled={submitting}
            whileTap={{ scale: 0.97 }}
            className="w-full rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:opacity-60"
          >
            {submitting ? "Procesando..." : "Confirmar pedido"}
          </motion.button>
          <Link to="/carrito" className="block text-center text-sm text-ink-500 hover:text-ink-800">
            Volver al carrito
          </Link>
        </aside>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  className = "",
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm ${className}`}>
      <span className="font-medium text-ink-700">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="rounded-xl border border-ink-200 px-3 py-2.5 outline-none transition-colors focus:border-brand-400"
      />
    </label>
  );
}

function FulfillmentOption({
  icon,
  label,
  description,
  selected,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileTap={{ scale: 0.98 }}
      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
        selected ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-brand-300"
      }`}
    >
      <span className={`mt-0.5 shrink-0 ${selected ? "text-brand-600" : "text-ink-400"}`}>{icon}</span>
      <span>
        <span className="block text-sm font-semibold text-ink-900">{label}</span>
        <span className="mt-0.5 block text-xs text-ink-500">{description}</span>
      </span>
    </motion.button>
  );
}

function ShippingOption({
  icon,
  label,
  price,
  selected,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  price: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileTap={{ scale: 0.98 }}
      className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm transition-colors ${
        selected ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-brand-300"
      }`}
    >
      <span className={`flex items-center gap-2 ${selected ? "text-brand-700" : "text-ink-800"}`}>
        {icon}
        {label}
      </span>
      <span className="font-semibold text-ink-900">{price === 0 ? "Gratis" : formatPrice(price)}</span>
    </motion.button>
  );
}

function PaymentOption({
  icon,
  label,
  selected,
  onSelect,
}: {
  icon: ReactNode;
  label: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onSelect}
      whileTap={{ scale: 0.98 }}
      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm transition-colors ${
        selected ? "border-brand-500 bg-brand-50" : "border-ink-200 hover:border-brand-300"
      }`}
    >
      <span className={selected ? "text-brand-600" : "text-ink-400"}>{icon}</span>
      <span className="flex-1 text-ink-800">{label}</span>
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
          selected ? "border-brand-600" : "border-ink-300"
        }`}
      >
        {selected && <span className="h-2 w-2 rounded-full bg-brand-600" />}
      </span>
    </motion.button>
  );
}
