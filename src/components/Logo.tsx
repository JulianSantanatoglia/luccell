import { Link } from "react-router-dom";
import { LogoMark } from "./LogoMark";

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 shrink-0">
      <LogoMark size={36} />
      <span className={`text-lg font-bold tracking-tight ${dark ? "text-white" : "text-ink-900"}`}>Luccell</span>
    </Link>
  );
}
