import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
        L
      </span>
      <span className="text-lg font-bold tracking-tight text-ink-900">Luccell</span>
    </Link>
  );
}
