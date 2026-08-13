import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, PartyPopper, Store, Truck } from "lucide-react";
import { formatPrice } from "../lib/format";

interface ConfirmationState {
  orderNumber: string;
  fulfillment: "recogida" | "envio";
  total: number;
}

export function OrderConfirmationPage() {
  const location = useLocation();
  const state = location.state as ConfirmationState | undefined;

  if (!state) return <Navigate to="/" replace />;

  return (
    <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-success-500/10 text-success-500"
      >
        <Check size={30} />
      </motion.span>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col items-center gap-4"
      >
        <h1 className="flex items-center gap-2 text-2xl font-bold text-ink-900">
          ¡Pedido confirmado! <PartyPopper size={22} className="text-accent-500" />
        </h1>
        <p className="text-ink-500">
          Número de pedido <span className="font-semibold text-ink-800">{state.orderNumber}</span>
        </p>
        <p className="flex max-w-md items-center gap-2 text-sm text-ink-500">
          {state.fulfillment === "recogida" ? <Store size={16} className="shrink-0 text-brand-500" /> : <Truck size={16} className="shrink-0 text-brand-500" />}
          {state.fulfillment === "recogida"
            ? "Te avisaremos en cuanto tu pedido esté listo para recoger en tienda."
            : "Te enviaremos un email con el seguimiento de tu envío."}
        </p>
        <p className="text-lg font-bold text-ink-900">Total: {formatPrice(state.total)}</p>
        <Link to="/catalogo" className="mt-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500">
          Seguir comprando
        </Link>
      </motion.div>
    </div>
  );
}
