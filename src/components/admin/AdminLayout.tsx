import { NavLink, Navigate, Outlet, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, LayoutDashboard, LogOut, Package, Receipt, Settings, ShoppingBag, Store, Tag, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { PendingSyncIndicator } from "./PendingSyncIndicator";

const NAV_ITEMS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/productos", label: "Productos", icon: Package },
  { to: "/admin/pedidos", label: "Pedidos", icon: Receipt },
  { to: "/admin/clientes", label: "Clientes", icon: Users },
  { to: "/admin/cupones", label: "Cupones", icon: Tag },
  { to: "/admin/catalogo", label: "Categorías y marcas", icon: Store },
  { to: "/admin/tpv", label: "TPV", icon: ShoppingBag },
  { to: "/admin/facturas", label: "Facturas", icon: FileText },
  { to: "/admin/facturacion", label: "Config. fiscal", icon: Settings },
];

export function AdminLayout() {
  const { user, loading, roleLoading, isAdmin, signOut } = useAuth();

  if (loading || roleLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950">
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
          className="h-8 w-8 rounded-full border-2 border-ink-700 border-t-brand-500"
        />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-ink-50">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-ink-800 bg-ink-950 text-ink-300 md:flex">
        <div className="flex h-16 items-center gap-2 px-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">L</span>
          <span className="font-bold text-white">Luccell Admin</span>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? "bg-brand-600 text-white" : "text-ink-300 hover:bg-ink-800 hover:text-white"
                }`
              }
            >
              <item.icon size={17} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-2 border-t border-ink-800 p-3">
          <PendingSyncIndicator />
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-300 hover:bg-ink-800 hover:text-white"
          >
            <Store size={17} /> Ver tienda
          </Link>
          <button
            onClick={signOut}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink-300 hover:bg-ink-800 hover:text-white"
          >
            <LogOut size={17} /> Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="flex h-16 items-center justify-between gap-2 border-b border-ink-100 bg-white px-4 md:hidden">
          <span className="font-bold text-ink-900">Luccell Admin</span>
          <div className="flex items-center gap-2">
            <PendingSyncIndicator compact />
            <button onClick={signOut} className="text-sm font-medium text-ink-500">
              Salir
            </button>
          </div>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b border-ink-100 bg-white px-3 py-2 md:hidden">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ${
                  isActive ? "bg-brand-600 text-white" : "text-ink-600"
                }`
              }
            >
              <item.icon size={15} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
