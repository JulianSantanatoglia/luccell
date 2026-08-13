import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useCatalog } from "../context/CatalogContext";

export function Layout() {
  const location = useLocation();
  const { loading, error } = useCatalog();

  return (
    <div className="flex min-h-screen flex-col bg-ink-50">
      <Header />
      <main className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center gap-3 py-32">
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              className="h-8 w-8 rounded-full border-2 border-brand-200 border-t-brand-600"
            />
            <p className="text-sm text-ink-500">Cargando catálogo...</p>
          </div>
        ) : error ? (
          <div className="container-page flex flex-col items-center gap-2 py-32 text-center">
            <p className="font-semibold text-ink-900">No pudimos cargar la tienda</p>
            <p className="text-sm text-ink-500">{error}</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        )}
      </main>
      <Footer />
    </div>
  );
}
