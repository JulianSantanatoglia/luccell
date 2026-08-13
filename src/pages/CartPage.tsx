import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import { formatPrice } from "../lib/format";
import { ProductIllustration } from "../components/illustrations/ProductIllustration";

export function CartPage() {
  const { lines, updateQuantity, removeItem, subtotal } = useCart();
  const { products, getCategory } = useCatalog();

  if (lines.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="container-page flex flex-col items-center gap-4 py-24 text-center"
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-500">
          <ShoppingBag size={28} />
        </span>
        <h1 className="text-2xl font-bold text-ink-900">Tu carrito está vacío</h1>
        <p className="text-ink-500">Explora el catálogo y encuentra el accesorio que buscas.</p>
        <Link to="/catalogo" className="rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-500">
          Ir al catálogo
        </Link>
      </motion.div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 text-2xl font-bold text-ink-900">Tu carrito</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-4">
          <AnimatePresence initial={false}>
            {lines.map((line) => {
              const product = products.find((p) => p.id === line.productId);
              if (!product) return null;
              const variant = product.variants.find((v) => v.id === line.variantId);
              const category = getCategory(product.categoryId);

              return (
                <motion.li
                  key={`${line.productId}-${line.variantId}`}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
                  className="flex gap-4 rounded-[24px] border border-ink-100 bg-white p-4"
                >
                  <Link to={`/producto/${product.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-ink-50">
                    <ProductIllustration
                      kind={product.illustration}
                      accent={variant?.colorHex ?? category?.color ?? "#7c3aed"}
                      className="h-full w-full"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link to={`/producto/${product.slug}`} className="font-semibold text-ink-900 hover:text-brand-600">
                          {product.title}
                        </Link>
                        {variant && <p className="mt-0.5 text-sm text-ink-500">{variant.color}</p>}
                      </div>
                      <button
                        onClick={() => removeItem(line.productId, line.variantId)}
                        className="text-ink-400 transition-colors hover:text-accent-500"
                        aria-label="Quitar del carrito"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-ink-200">
                        <button
                          onClick={() => updateQuantity(line.productId, line.variantId, line.quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center text-ink-600 transition-transform active:scale-90"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-7 text-center text-sm font-medium">{line.quantity}</span>
                        <button
                          onClick={() => updateQuantity(line.productId, line.variantId, line.quantity + 1)}
                          disabled={variant ? line.quantity >= variant.stock : false}
                          className="flex h-8 w-8 items-center justify-center text-ink-600 transition-transform active:scale-90 disabled:opacity-30"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="font-semibold text-ink-900">{formatPrice(product.price * line.quantity)}</span>
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>

        <aside className="h-fit rounded-[24px] border border-ink-100 bg-white p-6">
          <h2 className="mb-4 font-semibold text-ink-900">Resumen</h2>
          <div className="flex items-center justify-between text-sm text-ink-600">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-ink-400">Envío calculado en el siguiente paso</p>
          <Link
            to="/checkout"
            className="mt-5 block rounded-full bg-brand-600 px-6 py-3 text-center text-sm font-semibold text-white transition-transform hover:bg-brand-500 active:scale-[0.98]"
          >
            Finalizar compra
          </Link>
          <Link to="/catalogo" className="mt-3 block text-center text-sm text-ink-500 hover:text-ink-800">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
