import { motion } from "framer-motion";

// Ilustración propia (no foto) de una persona con su celular protegido,
// en estilo silueta plana con degradado — evita depender de fotos de banco
// y mantiene una identidad visual 100% propia de Luccell.
export function HeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 460" className={className} role="img" aria-hidden>
      <defs>
        <linearGradient id="hero-person" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.75" />
        </linearGradient>
        <linearGradient id="hero-phone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6f2ff" />
          <stop offset="100%" stopColor="#e4d6ff" />
        </linearGradient>
      </defs>

      {/* halo decorativo */}
      <circle cx="210" cy="215" r="180" fill="white" fillOpacity="0.08" />
      <circle cx="210" cy="215" r="140" fill="white" fillOpacity="0.07" />

      {/* silueta: torso */}
      <path
        d="M105,460 C105,330 122,255 158,222 C180,200 240,200 262,222 C298,255 315,330 315,460 Z"
        fill="url(#hero-person)"
      />
      {/* silueta: cabeza */}
      <circle cx="210" cy="140" r="58" fill="url(#hero-person)" />

      {/* brazo levantado sosteniendo el celular */}
      <rect
        x="243"
        y="150"
        width="38"
        height="140"
        rx="19"
        fill="url(#hero-person)"
        transform="rotate(-32 262 220)"
      />
      <circle cx="303" cy="168" r="24" fill="url(#hero-person)" />

      {/* celular en la mano */}
      <motion.g
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="278" y="88" width="70" height="128" rx="16" fill="url(#hero-phone)" transform="rotate(-8 313 152)" />
        <rect x="286" y="98" width="54" height="94" rx="8" fill="white" fillOpacity="0.55" transform="rotate(-8 313 152)" />

        {/* escudo flotante sobre el celular: motivo de protección de la marca */}
        <motion.g
          animate={{ y: [0, -5, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
        >
          <circle cx="345" cy="95" r="26" fill="#ff5b7a" />
          <path
            d="M345 82L338.6 85.3V90.9C338.6 94.9 341.2 98.4 345 99.8C348.8 98.4 351.4 94.9 351.4 90.9V85.3L345 82Z"
            fill="white"
          />
        </motion.g>
      </motion.g>

      {/* accesorios flotando alrededor, decorativos */}
      <motion.g animate={{ y: [0, 10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
        <rect x="70" y="120" width="34" height="34" rx="10" fill="white" fillOpacity="0.16" />
        <circle cx="87" cy="137" r="7" fill="white" fillOpacity="0.5" />
      </motion.g>
      <motion.g animate={{ y: [0, -12, 0] }} transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}>
        <circle cx="95" cy="330" r="18" fill="white" fillOpacity="0.14" />
      </motion.g>
      <motion.g animate={{ y: [0, 8, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay: 1 }}>
        <circle cx="355" cy="300" r="12" fill="white" fillOpacity="0.5" />
      </motion.g>
      <motion.g animate={{ y: [0, -8, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}>
        <circle cx="330" cy="380" r="8" fill="white" fillOpacity="0.4" />
      </motion.g>
    </svg>
  );
}
