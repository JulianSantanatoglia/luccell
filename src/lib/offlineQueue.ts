const QUEUE_KEY = "luccell-pending-sales-v1";

export interface PendingSaleItem {
  id: string;
  productId: string;
  variantId: string;
  title: string;
  variantColor: string;
  unitPrice: number;
  quantity: number;
}

export interface PendingSale {
  localId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  paymentMethod: "efectivo" | "tarjeta";
  total: number;
  items: PendingSaleItem[];
  createdAt: string;
  stockDecremented: boolean;
  syncError?: string;
}

function readQueue(): PendingSale[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as PendingSale[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(sales: PendingSale[]) {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(sales));
  } catch {
    // localStorage lleno o no disponible — la venta ya se le mostró al cajero,
    // pero no vamos a poder reintentarla más tarde. Caso extremo, no bloqueamos la venta.
  }
}

export function getPendingSales(): PendingSale[] {
  return readQueue();
}

export function addPendingSale(sale: PendingSale) {
  const queue = readQueue();
  queue.push(sale);
  writeQueue(queue);
}

export function removePendingSale(localId: string) {
  writeQueue(readQueue().filter((s) => s.localId !== localId));
}

export function updatePendingSale(localId: string, patch: Partial<PendingSale>) {
  writeQueue(readQueue().map((s) => (s.localId === localId ? { ...s, ...patch } : s)));
}

// Cantidad ya "vendida" en ventas pendientes de sincronizar, por variante —
// se resta del stock cacheado para que el TPV no permita sobrevender offline.
export function getPendingQuantityByVariant(): Map<string, number> {
  const map = new Map<string, number>();
  for (const sale of readQueue()) {
    for (const item of sale.items) {
      map.set(item.variantId, (map.get(item.variantId) ?? 0) + item.quantity);
    }
  }
  return map;
}
