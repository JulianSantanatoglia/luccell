import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useCatalog } from "../context/CatalogContext";
import { ProductGrid } from "../components/ProductGrid";
import { SectionHeader } from "../components/SectionHeader";
import { getCategoryIcon } from "../lib/categoryIcons";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.4, ease: "easeOut" },
  }),
};

export function HomePage() {
  const { categories, products } = useCatalog();
  const featured = products.filter((p) => p.featured);
  const bestSellers = products.filter((p) => p.bestSeller);
  const onSale = products.filter((p) => p.onSale);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-ink-100 bg-gradient-to-br from-brand-600 via-brand-500 to-accent-500">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-accent-400/30 blur-3xl" />

        <div className="container-page relative grid gap-8 py-14 sm:py-20 md:grid-cols-2 md:items-center">
          <motion.div initial="hidden" animate="show" className="text-white">
            <motion.span
              variants={fadeUp}
              custom={0}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide backdrop-blur"
            >
              <Sparkles size={13} /> Tienda física y online
            </motion.span>
            <motion.h1 variants={fadeUp} custom={1} className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
              Accesorios para tu móvil, listos hoy
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} className="mt-4 max-w-md text-white/90">
              Carcasas, protectores, cargadores y más — compra online y recoge en nuestra
              tienda de Alicante, o recíbelo en casa.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} className="mt-7 flex flex-wrap gap-3">
              <Link to="/catalogo">
                <motion.span
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-600 shadow-lg shadow-brand-900/20"
                >
                  Ver catálogo <ArrowRight size={16} />
                </motion.span>
              </Link>
              <Link to="/catalogo?ofertas=1">
                <motion.span
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white"
                >
                  Ver ofertas
                </motion.span>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative hidden md:block"
          >
            <div className="ml-auto grid w-fit grid-cols-2 gap-4">
              <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="h-28 w-28 rounded-[28px] bg-white/15 backdrop-blur" />
              <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }} className="mt-8 h-28 w-28 rounded-[28px] bg-white/25 backdrop-blur" />
              <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }} className="h-28 w-28 rounded-[28px] bg-white/25 backdrop-blur" />
              <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }} className="mt-8 h-28 w-28 rounded-[28px] bg-white/15 backdrop-blur" />
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container-page space-y-14 py-12">
        {/* Categorías */}
        <section>
          <SectionHeader title="Comprar por categoría" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((c, i) => {
              const Icon = getCategoryIcon(c.slug);
              return (
                <motion.div
                  key={c.id}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-40px" }}
                  variants={fadeUp}
                  custom={i}
                >
                  <Link to={`/catalogo?categoria=${c.slug}`}>
                    <motion.div
                      whileHover={{ y: -4, scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      className="flex flex-col items-center gap-2.5 rounded-[24px] border border-ink-100 bg-white p-5 text-center transition-shadow hover:shadow-lg hover:shadow-ink-200/40"
                    >
                      <span
                        className="flex h-12 w-12 items-center justify-center rounded-2xl text-white"
                        style={{ backgroundColor: c.color }}
                      >
                        <Icon size={22} />
                      </span>
                      <span className="text-xs font-medium text-ink-700">{c.name}</span>
                    </motion.div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Destacados */}
        <section>
          <SectionHeader title="Destacados" subtitle="Selección de la tienda" viewAllHref="/catalogo" />
          <ProductGrid products={featured} />
        </section>

        {/* Más vendidos */}
        <section>
          <SectionHeader title="Más vendidos" subtitle="Lo que más se lleva la gente" viewAllHref="/catalogo" />
          <ProductGrid products={bestSellers} />
        </section>

        {/* Ofertas */}
        <section>
          <SectionHeader title="Ofertas" subtitle="Por tiempo limitado" viewAllHref="/catalogo?ofertas=1" />
          <ProductGrid products={onSale} />
        </section>
      </div>
    </div>
  );
}
