interface LogoMarkProps {
  size?: number;
  className?: string;
  rounded?: string;
}

// Ícono de marca: celular protegido por un escudo — el motivo central de Luccell.
export function LogoMark({ size = 36, className = "", rounded = "rounded-xl" }: LogoMarkProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${rounded} bg-gradient-to-br from-brand-500 to-brand-700 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none">
        <rect x="6.5" y="2.5" width="11" height="19" rx="2.6" stroke="white" strokeWidth="1.5" strokeOpacity="0.85" />
        <rect x="10" y="4.4" width="4" height="1.1" rx="0.55" fill="white" fillOpacity="0.85" />
        <path
          d="M12 6.6L9.2 7.85V10.9C9.2 13.15 10.35 15 12 15.75C13.65 15 14.8 13.15 14.8 10.9V7.85L12 6.6Z"
          fill="white"
        />
      </svg>
    </span>
  );
}
