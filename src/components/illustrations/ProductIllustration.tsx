import type { IllustrationKind } from "../../types";

interface Props {
  kind: IllustrationKind;
  accent: string;
  className?: string;
}

// Silueta de teléfono reutilizada como base de varias composiciones.
function PhoneBody({ fill = "#1c1c24", x = 78, y = 40, w = 84, h = 168 }: { fill?: string; x?: number; y?: number; w?: number; h?: number }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx={22} fill={fill} />
  );
}

function Screen({ x = 84, y = 48, w = 72, h = 138, accent }: { x?: number; y?: number; w?: number; h?: number; accent: string }) {
  return (
    <rect x={x} y={y} width={w} height={h} rx={16} fill={accent} fillOpacity={0.22} />
  );
}

function CameraBump({ accent }: { accent: string }) {
  return (
    <g>
      <rect x={92} y={54} width={34} height={34} rx={12} fill="white" fillOpacity={0.16} />
      <circle cx={104} cy={66} r={6.5} fill={accent} />
      <circle cx={118} cy={66} r={6.5} fill="#0b0b0f" fillOpacity={0.5} />
      <circle cx={104} cy={80} r={6.5} fill="#0b0b0f" fillOpacity={0.5} />
    </g>
  );
}

function Illustration({ kind, accent }: { kind: IllustrationKind; accent: string }) {
  switch (kind) {
    case "case":
      return (
        <g>
          <PhoneBody fill="#14141b" />
          <Screen accent={accent} />
          <rect x={70} y={32} width={100} height={184} rx={28} fill="none" stroke={accent} strokeWidth={6} strokeOpacity={0.9} />
          <rect x={70} y={32} width={100} height={184} rx={28} fill={accent} fillOpacity={0.08} />
          <CameraBump accent={accent} />
        </g>
      );
    case "case-clear":
      return (
        <g>
          <PhoneBody fill="#14141b" />
          <Screen accent={accent} />
          <rect x={70} y={32} width={100} height={184} rx={28} fill="white" fillOpacity={0.06} stroke="white" strokeOpacity={0.5} strokeWidth={4} />
          <rect x={70} y={32} width={100} height={184} rx={28} fill="none" stroke={accent} strokeOpacity={0.6} strokeWidth={2} />
          <CameraBump accent={accent} />
        </g>
      );
    case "screen-glass":
      return (
        <g>
          <PhoneBody fill="#14141b" />
          <Screen accent={accent} />
          <rect x={84} y={48} width={72} height={138} rx={16} fill="none" stroke={accent} strokeWidth={4} />
          <path d="M96 60 L120 150" stroke="white" strokeOpacity={0.55} strokeWidth={8} strokeLinecap="round" />
          <path d="M112 60 L132 130" stroke="white" strokeOpacity={0.3} strokeWidth={6} strokeLinecap="round" />
          <circle cx={120} cy={200} r={14} fill={accent} />
          <text x={120} y={205} fontSize={13} fontWeight={700} fill="#0b0b0f" textAnchor="middle">9H</text>
        </g>
      );
    case "screen-hydrogel":
      return (
        <g>
          <PhoneBody fill="#14141b" />
          <Screen accent={accent} />
          <path
            d="M84 64 Q120 40 156 64 L156 170 Q120 194 84 170 Z"
            fill="none"
            stroke={accent}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path d="M98 66 L122 148" stroke="white" strokeOpacity={0.5} strokeWidth={7} strokeLinecap="round" />
        </g>
      );
    case "plotter":
      return (
        <g>
          <PhoneBody fill="#14141b" />
          <rect x={70} y={32} width={100} height={184} rx={28} fill={accent} fillOpacity={0.18} />
          <path
            d="M78 60 C110 40 130 90 168 76 M78 110 C112 96 128 140 168 122 M78 160 C110 148 132 190 168 172"
            stroke={accent}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
            opacity={0.85}
          />
          <rect x={70} y={32} width={100} height={184} rx={28} fill="none" stroke="white" strokeOpacity={0.25} strokeWidth={3} />
          <CameraBump accent={accent} />
        </g>
      );
    case "charger-wall":
      return (
        <g>
          <rect x={82} y={40} width={76} height={92} rx={20} fill="#14141b" />
          <rect x={82} y={40} width={76} height={92} rx={20} fill={accent} fillOpacity={0.16} />
          <rect x={108} y={30} width={10} height={20} rx={4} fill={accent} />
          <rect x={132} y={30} width={10} height={20} rx={4} fill={accent} />
          <rect x={104} y={70} width={32} height={32} rx={8} fill="white" fillOpacity={0.12} />
          <path d="M120 78 L112 96 L122 96 L114 114" stroke={accent} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path
            d="M120 132 C90 150 150 170 120 200"
            stroke={accent}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
            opacity={0.8}
          />
        </g>
      );
    case "charger-wireless":
      return (
        <g>
          <circle cx={120} cy={168} r={46} fill="#14141b" />
          <circle cx={120} cy={168} r={46} fill={accent} fillOpacity={0.15} />
          <circle cx={120} cy={168} r={30} fill="none" stroke={accent} strokeWidth={4} strokeOpacity={0.7} />
          <circle cx={120} cy={168} r={16} fill="none" stroke={accent} strokeWidth={3} strokeOpacity={0.5} />
          <rect x={90} y={46} width={60} height={100} rx={18} fill="#1c1c24" />
          <rect x={90} y={46} width={60} height={100} rx={18} fill="none" stroke="white" strokeOpacity={0.15} strokeWidth={2} />
          <path d="M108 130 C118 118 122 118 132 130" stroke={accent} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
          <path d="M104 138 C116 122 124 122 136 138" stroke={accent} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.4} />
        </g>
      );
    case "cable-lightning":
    case "cable-usbc":
      return (
        <g>
          <rect x={44} y={104} width={30} height={16} rx={4} fill="#1c1c24" />
          <rect x={44} y={104} width={30} height={16} rx={4} fill="none" stroke={accent} strokeWidth={2} />
          <path
            d="M74 112 C110 60 130 170 166 118"
            stroke={accent}
            strokeWidth={9}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M74 112 C110 60 130 170 166 118"
            stroke="white"
            strokeOpacity={0.18}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
          <rect x={166} y={110} width={30} height={16} rx={4} fill="#1c1c24" />
          <rect x={166} y={110} width={30} height={16} rx={4} fill="none" stroke={accent} strokeWidth={2} />
        </g>
      );
    case "earbuds-tws":
      return (
        <g>
          <rect x={78} y={100} width={84} height={64} rx={20} fill="#14141b" />
          <rect x={78} y={100} width={84} height={64} rx={20} fill={accent} fillOpacity={0.14} />
          <rect x={78} y={100} width={84} height={26} rx={13} fill="white" fillOpacity={0.08} />
          <circle cx={104} cy={140} r={16} fill="#1c1c24" stroke={accent} strokeWidth={3} />
          <circle cx={136} cy={140} r={16} fill="#1c1c24" stroke={accent} strokeWidth={3} />
          <rect x={99} y={124} width={10} height={20} rx={5} fill={accent} />
          <rect x={131} y={124} width={10} height={20} rx={5} fill={accent} />
        </g>
      );
    case "earbuds-wired":
      return (
        <g>
          <circle cx={92} cy={92} r={20} fill="#1c1c24" stroke={accent} strokeWidth={3} />
          <circle cx={148} cy={92} r={20} fill="#1c1c24" stroke={accent} strokeWidth={3} />
          <rect x={84} y={78} width={16} height={24} rx={7} fill={accent} />
          <rect x={140} y={78} width={16} height={24} rx={7} fill={accent} />
          <path d="M92 112 C92 150 120 150 120 176 M148 112 C148 150 120 150 120 176" stroke={accent} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.8} />
          <rect x={110} y={176} width={20} height={14} rx={5} fill="#1c1c24" stroke={accent} strokeWidth={2} />
        </g>
      );
    case "stand-car":
      return (
        <g>
          <g transform="rotate(-12 120 120)">
            <PhoneBody fill="#14141b" x={82} y={44} w={76} h={132} />
            <Screen accent={accent} x={90} y={52} w={60} h={116} />
          </g>
          <path d="M60 210 L120 172 L180 210 Z" fill={accent} fillOpacity={0.85} />
          <circle cx={120} cy={172} r={9} fill="#0b0b0f" />
          <path d="M104 226 L136 226" stroke={accent} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case "stand-desk":
      return (
        <g>
          <g transform="rotate(-8 120 116)">
            <PhoneBody fill="#14141b" x={84} y={40} w={72} h={130} />
            <Screen accent={accent} x={91} y={48} w={58} h={114} />
          </g>
          <path d="M76 214 L120 176 L164 214 Z" fill="none" stroke={accent} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M92 214 L148 214" stroke={accent} strokeWidth={7} strokeLinecap="round" />
        </g>
      );
    case "popsocket":
      return (
        <g>
          <PhoneBody fill="#14141b" x={70} y={32} w={100} h={184} />
          <rect x={70} y={32} width={100} height={184} rx={28} fill={accent} fillOpacity={0.1} />
          <CameraBump accent={accent} />
          <rect x={112} y={150} width={16} height={22} fill="#1c1c24" />
          <ellipse cx={120} cy={150} rx={30} ry={12} fill="#1c1c24" />
          <circle cx={120} cy={186} r={34} fill={accent} />
          <circle cx={120} cy={186} r={34} fill="none" stroke="white" strokeOpacity={0.25} strokeWidth={3} />
          <circle cx={108} cy={176} r={7} fill="white" fillOpacity={0.35} />
        </g>
      );
    case "pack":
      return (
        <g>
          <PhoneBody fill="#14141b" x={62} y={40} w={78} h={160} />
          <rect x={62} y={40} width={78} height={160} rx={24} fill={accent} fillOpacity={0.16} />
          <rect x={62} y={40} width={78} height={160} rx={24} fill="none" stroke={accent} strokeWidth={4} />
          <g transform="translate(128 118)">
            <rect x={0} y={0} width={64} height={54} rx={10} fill="#1c1c24" stroke={accent} strokeWidth={3} />
            <rect x={0} y={20} width={64} height={10} fill={accent} />
            <rect x={26} y={0} width={10} height={54} fill={accent} />
            <path d="M14 0 C14 -14 26 -14 32 0 C38 -14 50 -14 50 0" stroke={accent} strokeWidth={3} fill="none" />
          </g>
        </g>
      );
    default:
      return <PhoneBody fill={accent} />;
  }
}

export function ProductIllustration({ kind, accent, className }: Props) {
  const gradientId = `grad-${kind}-${accent.replace("#", "")}`;
  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-hidden>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity={0.28} />
          <stop offset="100%" stopColor={accent} stopOpacity={0.08} />
        </linearGradient>
      </defs>
      <rect width="240" height="240" fill={`url(#${gradientId})`} />
      <circle cx={120} cy={120} r={92} fill="white" fillOpacity={0.5} />
      <circle cx={120} cy={120} r={92} fill={accent} fillOpacity={0.06} />
      <Illustration kind={kind} accent={accent} />
    </svg>
  );
}
