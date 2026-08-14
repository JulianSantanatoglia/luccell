import { supabase } from "./supabase";
import { getPendingSales, removePendingSale, updatePendingSale, type PendingSale } from "./offlineQueue";

export interface SyncResult {
  synced: number;
  failed: number;
  stockWarnings: string[];
}

async function syncOne(sale: PendingSale): Promise<{ ok: boolean; stockWarning?: string }> {
  // upsert + ignoreDuplicates hace que reintentar una venta ya sincronizada
  // (por ejemplo si se cortó la conexión a mitad de camino) no la duplique.
  const { error: orderError } = await supabase
    .from("orders")
    .upsert(
      {
        id: sale.orderId,
        order_number: sale.orderNumber,
        status: "entregado",
        fulfillment: "recogida",
        channel: "tpv",
        contact_name: sale.customerName || "Venta en local",
        contact_email: "venta-local@luccell.es",
        contact_phone: "-",
        payment_method: sale.paymentMethod,
        subtotal: sale.total,
        shipping_cost: 0,
        discount_amount: 0,
        total: sale.total,
        created_at: sale.createdAt,
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

  if (orderError) return { ok: false };

  const { error: itemsError } = await supabase.from("order_items").upsert(
    sale.items.map((item) => ({
      id: item.id,
      order_id: sale.orderId,
      product_id: item.productId,
      variant_id: item.variantId,
      title: item.title,
      variant_color: item.variantColor,
      unit_price: item.unitPrice,
      quantity: item.quantity,
    })),
    { onConflict: "id", ignoreDuplicates: true }
  );

  if (itemsError) return { ok: false };

  if (!sale.stockDecremented) {
    for (const item of sale.items) {
      const { error: stockError } = await supabase.rpc("decrement_variant_stock", {
        p_variant_id: item.variantId,
        p_quantity: item.quantity,
      });
      if (stockError) {
        // El pedido y sus items ya quedaron guardados — el problema es solo el stock
        // (por ejemplo, se vendió de más entre el momento offline y la sincronización).
        // No revertimos la venta: se avisa para que se revise el stock a mano.
        return { ok: true, stockWarning: `${sale.orderNumber}: ${item.title} — revisar stock manualmente` };
      }
    }
    // Se persiste ANTES de que syncPendingSales borre la venta de la cola: si la app
    // se cierra justo acá, el próximo intento sabe que no debe descontar stock de nuevo.
    updatePendingSale(sale.localId, { stockDecremented: true });
  }

  // generate_invoice es idempotente (una factura por pedido), así que no hace
  // falta trackear esto por separado — un reintento simplemente no hace nada.
  await supabase.rpc("generate_invoice", { p_order_id: sale.orderId }).then(
    () => {},
    () => {}
  );

  return { ok: true };
}

// La TPV y el indicador global pueden disparar una sincronización al mismo
// tiempo (por ejemplo, justo al recuperar conexión). Este lock evita que dos
// llamadas concurrentes procesen la misma venta pendiente en simultáneo.
let syncInFlight: Promise<SyncResult> | null = null;

export async function syncPendingSales(): Promise<SyncResult> {
  if (syncInFlight) return syncInFlight;

  syncInFlight = runSync().finally(() => {
    syncInFlight = null;
  });
  return syncInFlight;
}

async function runSync(): Promise<SyncResult> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { synced: 0, failed: 0, stockWarnings: [] };
  }

  const queue = getPendingSales();
  let synced = 0;
  let failed = 0;
  const stockWarnings: string[] = [];

  for (const sale of queue) {
    const result = await syncOne(sale);
    if (result.ok) {
      if (result.stockWarning) stockWarnings.push(result.stockWarning);
      removePendingSale(sale.localId);
      synced += 1;
    } else {
      failed += 1;
      // Seguimos con las demás en vez de cortar todo el lote por una que falló.
    }
  }

  return { synced, failed, stockWarnings };
}
