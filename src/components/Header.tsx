import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/", label: "Inicio", end: true },
  { to: "/catalogo", label: "Catálogo" },
  { to: "/catalogo?ofertas=1", label: "Ofertas" },
];

function navLinkClass(active: boolean) {
  return `text-sm font-medium transition-colors ${
    active ? "text-brand-600" : "text-ink-600 hover:text-ink-900"
  }`;
}

export function Header() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { user } = useAuth();

  const prevCount = useRef(itemCount);
  const [bump, setBump] = useState(false);
  useEffect(() => {
    if (itemCount > prevCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 350);
      return () => clearTimeout(t);
    }
    prevCount.current = itemCount;
  }, [itemCount]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    navigate(`/catalogo?${params.toString()}`);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink key={link.label} to={link.to} end={link.end} className={({ isActive }) => navLinkClass(isActive)}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={handleSearch} className="ml-auto hidden max-w-sm flex-1 md:flex">
          <div className="flex w-full items-center gap-2 rounded-full border border-ink-200 bg-ink-50 px-4 py-2 transition-colors focus-within:border-brand-400 focus-within:bg-white">
            <Search size={16} className="shrink-0 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              type="search"
              placeholder="Buscar carcasa, cargador, modelo..."
              className="w-full bg-transparent text-sm text-ink-800 outline-none placeholder:text-ink-400"
            />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-3 md:ml-0">
          <Link
            to={user ? "/cuenta" : "/login"}
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-ink-200 text-ink-700 transition-colors hover:border-brand-400 hover:text-brand-600 sm:flex"
            aria-label={user ? "Mi cuenta" : "Iniciar sesión"}
          >
            <User size={18} />
          </Link>

          <Link
            to="/carrito"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 text-ink-700 transition-colors hover:border-brand-400 hover:text-brand-600"
            aria-label="Carrito"
          >
            <motion.span animate={bump ? { scale: [1, 1.25, 1] } : {}} transition={{ duration: 0.35 }}>
              <ShoppingBag size={18} />
            </motion.span>
            <AnimatePresence>
              {itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1 text-xs font-semibold text-white"
                >
                  {itemCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-200 text-ink-700 md:hidden"
            aria-label="Abrir menú"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="overflow-hidden border-t border-ink-100 bg-white md:hidden"
          >
            <div className="px-4 pb-4 pt-3">
              <form onSubmit={handleSearch} className="mb-3 flex items-center gap-2 rounded-full border border-ink-200 bg-ink-50 px-4 py-2">
                <Search size={16} className="text-ink-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  type="search"
                  placeholder="Buscar productos..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-ink-400"
                />
              </form>
              <nav className="flex flex-col gap-3">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.label}
                    to={link.to}
                    end={link.end}
                    onClick={() => setMenuOpen(false)}
                    className={({ isActive }) => navLinkClass(isActive)}
                  >
                    {link.label}
                  </NavLink>
                ))}
                <NavLink
                  to={user ? "/cuenta" : "/login"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  {user ? "Mi cuenta" : "Iniciar sesión"}
                </NavLink>
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
