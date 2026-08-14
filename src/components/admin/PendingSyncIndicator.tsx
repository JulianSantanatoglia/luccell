import { useCallback, useEffect, useState } from "react";
import { RefreshCw, WifiOff } from "lucide-react";
import { useOnlineStatus } from "../../lib/useOnlineStatus";
import { getPendingSales } from "../../lib/offlineQueue";
import { syncPendingSales } from "../../lib/offlineSync";
import { useCatalog } from "../../context/CatalogContext";

export function PendingSyncIndicator({ compact = false }: { compact?: boolean }) {
  const online = useOnlineStatus();
  const { refresh } = useCatalog();
  const [count, setCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const updateCount = useCallback(() => setCount(getPendingSales().length), []);

  const trySync = useCallback(async () => {
    if (getPendingSales().length === 0 || !navigator.onLine) return;
    setSyncing(true);
    const result = await syncPendingSales();
    updateCount();
    setSyncing(false);
    if (result.synced > 0) await refresh();
  }, [refresh, updateCount]);

  useEffect(() => {
    updateCount();
    const interval = setInterval(updateCount, 5000);
    return () => clearInterval(interval);
  }, [updateCount]);

  useEffect(() => {
    if (online) trySync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  if (online && count === 0) return null;

  return (
    <button
      onClick={trySync}
      disabled={!online || syncing}
      title={online ? "Sincronizar ventas pendientes" : "Sin conexión"}
      className={`flex items-center gap-1.5 rounded-full text-xs font-medium ${
        compact
          ? "px-2.5 py-1 " + (online ? "bg-brand-50 text-brand-700" : "bg-warning-500/10 text-warning-500")
          : "w-full justify-center px-3 py-2 " + (online ? "bg-brand-600 text-white" : "bg-warning-500/15 text-warning-500")
      }`}
    >
      {online ? <RefreshCw size={13} className={syncing ? "animate-spin" : ""} /> : <WifiOff size={13} />}
      {online
        ? syncing
          ? "Sincronizando..."
          : `${count} venta${count > 1 ? "s" : ""} sin sincronizar`
        : `Sin conexión${count > 0 ? ` · ${count} pendiente${count > 1 ? "s" : ""}` : ""}`}
    </button>
  );
}
