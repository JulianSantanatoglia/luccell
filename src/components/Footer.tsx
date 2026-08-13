import { Link } from "react-router-dom";
import { Clock, Mail, MapPin } from "lucide-react";
import { useCatalog } from "../context/CatalogContext";

export function Footer() {
  const { categories } = useCatalog();
  return (
    <footer className="mt-16 border-t border-ink-100 bg-ink-950 text-ink-300">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div>
          <span className="text-lg font-bold text-white">Luccell</span>
          <p className="mt-3 text-sm leading-relaxed">
            Accesorios para telefonía móvil. Del local a tu casa, con el mismo stock.
          </p>
          <p className="mt-4 flex items-start gap-2 text-sm">
            <MapPin size={16} className="mt-0.5 shrink-0 text-brand-400" />
            C. del Maestro Alonso, 41<br />03010 Alicante, España
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Categorías</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link to={`/catalogo?categoria=${c.slug}`} className="transition-colors hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Ayuda</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link to="/catalogo" className="transition-colors hover:text-white">Cómo comprar</Link></li>
            <li><Link to="/catalogo" className="transition-colors hover:text-white">Envíos y recogida en tienda</Link></li>
            <li><Link to="/catalogo" className="transition-colors hover:text-white">Devoluciones</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contacto</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-center gap-2"><Clock size={15} className="text-brand-400" /> Lunes a sábado, 10:00 - 20:00</li>
            <li className="flex items-center gap-2"><Mail size={15} className="text-brand-400" /> hola@luccell.es</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink-800 py-5 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} Luccell. Todos los derechos reservados.
      </div>
    </footer>
  );
}
