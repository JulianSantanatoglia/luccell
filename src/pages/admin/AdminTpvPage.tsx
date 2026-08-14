import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  CloudOff,
  Minus,
  Plus,
  Printer,
  RefreshCw,
  Search,
  ShoppingCart,
  Trash2,
  WifiOff,
} from "lucide-react";
import { useCatalog } from "../../context/CatalogContext";
import { formatPrice } from "../../lib/format";
import { ProductIllustration } from "../../components/illustrations/ProductIllustration";
import { useOnlineStatus } from "../../lib/useOnlineStatus";
import {
  addPendingSale,
  getPendingQuantityByVariant,
  getPendingSales,
  type PendingSale,
} from "../../lib/offlineQueue";
import { syncPendingSales } from "../../lib/offlineSync";
import type { Product } from "../../types";

interface SaleLine {
  productId: string;
  variantId: string;
  title: string;
  variantColor: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
}

export function AdminTpvPage() {
  const { products, getCategory, refresh } = useCatalog();
  const online = useOnlineStatus();
  const [query, setQuery] = useState("");
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const [lines, setLines] = useState<SaleLine[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"efectivo" | "tarjeta">("efectivo");
  const [charging, setCharging] = useState(false);
  const [receipt, setReceipt] = useState<{ orderNumber: string; total: number; lines: SaleLine[]; queuedOffline: boolean } | null>(
    null
  );
  const [pending, setPending] = useState<PendingSale[]>([]);
  const [pendingQty, setPendingQty] = useState<Map<string, number>>(new Map());
  const [syncing, setSyncing] = useState(false);

  const refreshPendingState = useCallback(() => {
    setPending(getPendingSales());
    setPendingQty(getPendingQuantityByVariant());
  }, []);

  useEffect(() => {
    refreshPendingState();
  }, [refreshPendingState]);

  const trySync = useCallback(async () => {
    if (getPendingSales().length === 0) return;
    setSyncing(true);
    const result = await syncPendingSales();
    refreshPendingState();
    setSyncing(false);
    if (result.synced > 0) {
      await refresh();
    }
    if (result.stockWarnings.length > 0) {
      alert(`Algunas ventas sincronizaron pero con problemas de stock:\n${result.stockWarnings.join("\n")}`);
    }
  }, [refresh, refreshPendingState]);

  useEffect(() => {
    if (online) trySync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  function effectiveStock(variantId: string, rawStock: number) {
    return Math.max(0, rawStock - (pendingQty.get(variantId) ?? 0));
  }

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const needle = query.toLowerCase();
    return products
      .filter((p) => p.title.toLowerCase().includes(needle) || p.variants.some((v) => v.sku.toLowerCase().includes(needle)))
      .slice(0, 8);
  }, [query, products]);

  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  function addLine(product: Product, variantId: string) {
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant) return;
    const stock = effectiveStock(variant.id, variant.stock);
    if (stock === 0) return;

    setLines((prev) => {
      const existing = prev.find((l) => l.variantId === variantId);
      if (existing) {
        if (existing.quantity >= stock) return prev;
        return prev.map((l) => (l.variantId === variantId ? { ...l, quantity: l.quantity + 1 } : l));
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          variantColor: variant.color,
          unitPrice: product.price,
          quantity: 1,
          maxStock: stock,
        },
      ];
    });
    setOpenProduct(null);
    setQuery("");
  }

  function updateQty(variantId: string, quantity: number) {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.variantId !== variantId)
        : prev.map((l) => (l.variantId === variantId ? { ...l, quantity: Math.min(quantity, l.maxStock) } : l))
    );
  }

  async function handleCharge() {
    if (lines.length === 0) return;
    setCharging(true);

    const orderId = crypto.randomUUID();
    const orderNumber = `TPV-${Math.floor(100000 + Math.random() * 900000)}`;

    const sale: PendingSale = {
      localId: crypto.randomUUID(),
      orderId,
      orderNumber,
      customerName: customerName.trim(),
      paymentMethod,
      total,
      items: lines.map((l) => ({
        id: crypto.randomUUID(),
        productId: l.productId,
        variantId: l.variantId,
        title: l.title,
        variantColor: l.variantColor,
        unitPrice: l.unitPrice,
        quantity: l.quantity,
      })),
      createdAt: new Date().toISOString(),
      stockDecremented: false,
    };

    // Guardamos localmente primero: la venta queda confirmada para el cajero
    // sin depender de la latencia (o disponibilidad) de la red.
    addPendingSale(sale);
    refreshPendingState();

    setReceipt({ orderNumber, total, lines, queuedOffline: !online });
    setLines([]);
    setCustomerName("");
    setCharging(false);

    if (online) {
      await trySync();
    }
  }

  function handleNewSale() {
    setReceipt(null);
  }

  if (receipt) {
    return (
      <div className="mx-auto max-w-sm space-y-6 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success-500/10 text-success-500">
          <CheckCircle2 size={28} />
        </span>
        <div>
          <h1 className="text-xl font-bold text-ink-900">Venta registrada</h1>
          <p className="text-sm text-ink-500">{receipt.orderNumber}</p>
          {receipt.queuedOffline && (
            <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-medium text-warning-500">
              <CloudOff size={13} /> Guardada sin conexión — se sincronizará sola
            </p>
          )}
        </div>

        <div id="ticket" className="space-y-3 rounded-[20px] border border-ink-100 bg-white p-6 text-left">
          <p className="text-center text-sm font-semibold text-ink-900">Luccell — Ticket de venta</p>
          <p className="text-center text-xs text-ink-400">C. del Maestro Alonso, 41, Alicante</p>
          <ul className="divide-y divide-ink-50 border-y border-ink-100 py-2 text-sm">
            {receipt.lines.map((l) => (
              <li key={l.variantId} className="flex justify-between py-1.5">
                <span className="text-ink-700">
                  {l.title} ({l.variantColor}) × {l.quantity}
                </span>
                <span className="font-medium text-ink-900">{formatPrice(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-base font-bold text-ink-900">
            <span>Total</span>
            <span>{formatPrice(receipt.total)}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => window.print()}
            className="flex flex-1 items-center justify-center gap-2 rounded-full border border-ink-200 px-6 py-3 text-sm font-medium text-ink-700"
          >
            <Printer size={16} /> Imprimir
          </button>
          <button
            onClick={handleNewSale}
            className="flex-1 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500"
          >
            Nueva venta
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!online && (
        <div className="flex items-center gap-2 rounded-[16px] border border-warning-500/30 bg-warning-500/10 px-4 py-2.5 text-sm font-medium text-warning-500">
          <WifiOff size={16} /> Sin conexión — las ventas se guardan en este dispositivo y se sincronizan solas al volver internet.
        </div>
      )}

      {online && pending.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-[16px] border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm">
          <span className="font-medium text-brand-700">
            {pending.length} venta{pending.length > 1 ? "s" : ""} sin sincronizar
          </span>
          <button
            onClick={trySync}
            disabled={syncing}
            className="ml-auto flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
          >
            <RefreshCw size={12} className={syncing ? "animate-spin" : ""} /> {syncing ? "Sincronizando..." : "Sincronizar ahora"}
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold text-ink-900">Punto de venta</h1>
            <p className="text-sm text-ink-500">Buscá un producto para agregarlo a la venta</p>
          </div>

          <div className="relative">
            <div className="flex items-center gap-2 rounded-full border border-ink-200 bg-white px-4 py-3">
              <Search size={16} className="text-ink-400" />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpenProduct(null);
                }}
                placeholder="Buscar por nombre o SKU..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
              />
            </div>

            {results.length > 0 && (
              <div className="absolute z-10 mt-2 w-full space-y-1 rounded-[20px] border border-ink-100 bg-white p-2 shadow-lg">
                {results.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setOpenProduct(openProduct?.id === p.id ? null : p)}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-ink-50"
                  >
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ink-50">
                      <ProductIllustration kind={p.illustration} accent={getCategory(p.categoryId)?.color ?? "#7c3aed"} className="h-full w-full" />
                    </div>
                    <span className="flex-1 text-sm text-ink-800">{p.title}</span>
                    <span className="text-sm font-medium text-ink-900">{formatPrice(p.price)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {openProduct && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-[20px] border border-ink-100 bg-white p-5"
            >
              <p className="mb-3 text-sm font-semibold text-ink-900">{openProduct.title} — elegí variante</p>
              <div className="flex flex-wrap gap-2">
                {openProduct.variants.map((v) => {
                  const stock = effectiveStock(v.id, v.stock);
                  return (
                    <button
                      key={v.id}
                      disabled={stock === 0}
                      onClick={() => addLine(openProduct, v.id)}
                      className="flex items-center gap-2 rounded-full border border-ink-200 px-3 py-2 text-sm hover:border-brand-400 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span className="h-3 w-3 rounded-full border border-ink-200" style={{ backgroundColor: v.colorHex }} />
                      {v.color} · {stock} u.
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {!query && (
            <p className="rounded-[20px] border border-dashed border-ink-200 p-10 text-center text-sm text-ink-500">
              Escribí el nombre o SKU de un producto para empezar.
            </p>
          )}
        </div>

        <aside className="h-fit space-y-4 rounded-[20px] border border-ink-100 bg-white p-6">
          <h2 className="flex items-center gap-2 font-semibold text-ink-900">
            <ShoppingCart size={17} /> Venta actual
          </h2>

          {lines.length === 0 ? (
            <p className="text-sm text-ink-500">Todavía no agregaste productos.</p>
          ) : (
            <ul className="space-y-3">
              {lines.map((l) => (
                <li key={l.variantId} className="flex items-center gap-2 text-sm">
                  <div className="flex-1">
                    <p className="font-medium text-ink-800">{l.title}</p>
                    <p className="text-xs text-ink-500">{l.variantColor}</p>
                  </div>
                  <div className="flex items-center rounded-full border border-ink-200">
                    <button onClick={() => updateQty(l.variantId, l.quantity - 1)} className="flex h-7 w-7 items-center justify-center text-ink-600">
                      <Minus size={12} />
                    </button>
                    <span className="w-6 text-center text-xs font-medium">{l.quantity}</span>
                    <button
                      onClick={() => updateQty(l.variantId, l.quantity + 1)}
                      disabled={l.quantity >= l.maxStock}
                      className="flex h-7 w-7 items-center justify-center text-ink-600 disabled:opacity-30"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <span className="w-16 text-right font-semibold text-ink-900">{formatPrice(l.unitPrice * l.quantity)}</span>
                  <button onClick={() => updateQty(l.variantId, 0)} className="text-ink-400 hover:text-accent-500">
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Cliente (opcional)"
            className="w-full rounded-xl border border-ink-200 px-3 py-2 text-sm outline-none focus:border-brand-400"
          />

          <div className="flex gap-2">
            <button
              onClick={() => setPaymentMethod("efectivo")}
              className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${paymentMethod === "efectivo" ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"}`}
            >
              Efectivo
            </button>
            <button
              onClick={() => setPaymentMethod("tarjeta")}
              className={`flex-1 rounded-xl border px-3 py-2 text-sm font-medium ${paymentMethod === "tarjeta" ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600"}`}
            >
              Tarjeta
            </button>
          </div>

          <div className="flex justify-between border-t border-ink-100 pt-3 text-base font-bold text-ink-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <motion.button
            onClick={handleCharge}
            disabled={lines.length === 0 || charging}
            whileTap={{ scale: 0.97 }}
            className="w-full rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50"
          >
            {charging ? "Cobrando..." : "Cobrar"}
          </motion.button>
        </aside>
      </div>
    </div>
  );
}
