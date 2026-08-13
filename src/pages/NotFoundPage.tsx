import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";

export function NotFoundPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="container-page flex flex-col items-center gap-4 py-24 text-center"
    >
      <motion.span
        animate={{ rotate: [0, -12, 12, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500"
      >
        <Compass size={28} />
      </motion.span>
      <h1 className="text-3xl font-bold text-ink-900">404</h1>
      <p className="text-ink-500">No encontramos la página que buscas.</p>
      <Link to="/" className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500">
        Volver al inicio
      </Link>
    </motion.div>
  );
}
