import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { Product } from "../types";
import { useCatalog } from "../context/CatalogContext";
import { isOutOfStock } from "../lib/catalog";
import { formatPrice } from "../lib/format";
import { ProductIllustration } from "./illustrations/ProductIllustration";

export function ProductCard({ product }: { product: Product }) {
  const { getCategory } = useCatalog();
  const category = getCategory(product.categoryId);
  const outOfStock = isOutOfStock(product);

  return (
    <motion.div whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} transition={{ type: "spring", stiffness: 300, damping: 22 }}>
    <Link
      to={`/producto/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-[28px] border border-ink-100 bg-white transition-shadow hover:shadow-xl hover:shadow-ink-200/50"
    >
      <div className="relative aspect-square overflow-hidden bg-ink-50">
        <ProductIllustration
          kind={product.illustration}
          accent={category?.color ?? "#7c3aed"}
          className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-0 -translate-x-full -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full" />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.onSale && (
            <span className="rounded-full bg-accent-500 px-2.5 py-1 text-xs font-semibold text-white">Oferta</span>
          )}
          {product.bestSeller && !outOfStock && (
            <span className="rounded-full bg-ink-900 px-2.5 py-1 text-xs font-semibold text-white">Más vendido</span>
          )}
        </div>
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-ink-900/50">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink-900">Agotado</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-ink-400">{category?.name}</span>
        <h3 className="line-clamp-2 text-sm font-semibold text-ink-900">{product.title}</h3>

        <div className="mt-auto flex items-center gap-2 pt-2">
          <span className="text-base font-bold text-ink-900">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-sm text-ink-400 line-through">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>

        {product.variants.length > 1 && (
          <div className="flex items-center gap-1.5 pt-1">
            {product.variants.slice(0, 5).map((v) => (
              <span
                key={v.id}
                title={v.color}
                className="h-3.5 w-3.5 rounded-full border border-ink-200"
                style={{ backgroundColor: v.colorHex }}
              />
            ))}
          </div>
        )}
      </div>
    </Link>
    </motion.div>
  );
}
