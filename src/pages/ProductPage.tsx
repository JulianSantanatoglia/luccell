import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Minus, Plus, ShoppingBag, Store, Truck } from "lucide-react";
import { useCatalog } from "../context/CatalogContext";
import { formatPrice } from "../lib/format";
import { useCart } from "../context/CartContext";
import { ProductGrid } from "../components/ProductGrid";
import { ProductIllustration } from "../components/illustrations/ProductIllustration";

const VARIANT_IS_COLOR_KIND = new Set(["case", "case-clear", "plotter", "popsocket", "pack"]);

export function ProductPage() {
  const { slug } = useParams();
  const { getBrand, getCategory, getProductBySlug, products } = useCatalog();
  const product = slug ? getProductBySlug(slug) : undefined;

  const [selectedVariantId, setSelectedVariantId] = useState(
    () => product?.variants.find((v) => v.stock > 0)?.id ?? product?.variants[0]?.id
  );
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  const related = useMemo(
    () =>
      product ? products.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4) : [],
    [product, products]
  );

  if (!product) return <Navigate to="/catalogo" replace />;

  const category = getCategory(product.categoryId);
  const brand = getBrand(product.brandId);
  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId);
  const accent =
    VARIANT_IS_COLOR_KIND.has(product.illustration) && selectedVariant
      ? selectedVariant.colorHex
      : category?.color ?? "#7c3aed";

  function handleAddToCart() {
    if (!selectedVariant || selectedVariant.stock === 0) return;
    addItem(product!.id, selectedVariant.id, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  const outOfStock = !selectedVariant || selectedVariant.stock === 0;

  return (
    <div className="container-page py-8">
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-ink-500">
        <Link to="/" className="hover:text-ink-800">Inicio</Link>
        <ChevronRight size={14} />
        <Link to={`/catalogo?categoria=${category?.slug}`} className="hover:text-ink-800">{category?.name}</Link>
        <ChevronRight size={14} />
        <span className="text-ink-800">{product.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="aspect-square overflow-hidden rounded-[32px] bg-ink-50"
        >
          <ProductIllustration kind={product.illustration} accent={accent} className="h-full w-full" />
        </motion.div>

        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">{brand?.name}</span>
          <h1 className="mt-1 text-2xl font-bold text-ink-900 sm:text-3xl">{product.title}</h1>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-2xl font-bold text-ink-900">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-lg text-ink-400 line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
            {product.onSale && (
              <span className="rounded-full bg-accent-500 px-2.5 py-1 text-xs font-semibold text-white">Oferta</span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-600">{product.description}</p>

          {product.variants.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-sm font-semibold text-ink-900">
                {product.variants[0].compatibleModel ? "Modelo" : "Color"}
              </h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isSelected = v.id === selectedVariantId;
                  const isOut = v.stock === 0;
                  return (
                    <button
                      key={v.id}
                      disabled={isOut}
                      onClick={() => setSelectedVariantId(v.id)}
                      title={isOut ? `${v.color} — agotado` : v.color}
                      className={`relative flex items-center gap-2 rounded-full border px-3 py-2 text-sm transition-colors ${
                        isSelected ? "border-brand-500 text-brand-700" : "border-ink-200 text-ink-700"
                      } ${isOut ? "cursor-not-allowed opacity-40" : "hover:border-brand-400"}`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="variant-highlight"
                          className="absolute inset-0 rounded-full bg-brand-50"
                          transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        />
                      )}
                      <span
                        className="relative h-3.5 w-3.5 rounded-full border border-ink-200"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      <span className="relative">
                        {v.color}
                        {isOut && " (agotado)"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-4 text-sm">
            {selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5 && (
              <span className="font-medium text-warning-500">¡Últimas {selectedVariant.stock} unidades!</span>
            )}
            {selectedVariant && selectedVariant.stock > 5 && (
              <span className="font-medium text-success-500">En stock</span>
            )}
            {outOfStock && <span className="font-medium text-ink-400">Sin stock para esta variante</span>}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-ink-200">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center text-ink-600 transition-transform active:scale-90"
                aria-label="Restar cantidad"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(q + 1, selectedVariant?.stock ?? 1))}
                className="flex h-10 w-10 items-center justify-center text-ink-600 transition-transform active:scale-90"
                aria-label="Sumar cantidad"
              >
                <Plus size={16} />
              </button>
            </div>

            <motion.button
              onClick={handleAddToCart}
              disabled={outOfStock}
              whileTap={{ scale: 0.96 }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-ink-200 disabled:text-ink-400"
            >
              <AnimatePresence mode="wait" initial={false}>
                {added ? (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center gap-2"
                  >
                    <Check size={16} /> Añadido
                  </motion.span>
                ) : (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center gap-2"
                  >
                    <ShoppingBag size={16} /> {outOfStock ? "Sin stock" : "Añadir al carrito"}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          <div className="mt-6 space-y-2 text-sm text-ink-500">
            <p className="flex items-center gap-2"><Store size={16} className="text-brand-500" /> Recogida gratuita en tienda (Alicante)</p>
            <p className="flex items-center gap-2"><Truck size={16} className="text-brand-500" /> Envío a toda España</p>
            {selectedVariant && <p className="text-ink-400">SKU: {selectedVariant.sku}</p>}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-xl font-bold text-ink-900">También te puede interesar</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
