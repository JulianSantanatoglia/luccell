import {
  Cable,
  Headphones,
  MonitorSmartphone,
  Palette,
  Smartphone,
  ShieldCheck,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  carcasas: Smartphone,
  "protectores-pantalla": ShieldCheck,
  plotters: Palette,
  cargadores: Zap,
  cables: Cable,
  auriculares: Headphones,
  soportes: MonitorSmartphone,
  accesorios: Sparkles,
};

export function getCategoryIcon(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug] ?? Sparkles;
}
