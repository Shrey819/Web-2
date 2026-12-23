import { useId } from "react";

interface BrandLogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: {
    icon: "h-8 w-8",
    title: "text-base",
    subtitle: "text-[9px]",
    gap: "gap-2",
  },
  md: {
    icon: "h-10 w-10",
    title: "text-lg",
    subtitle: "text-[10px]",
    gap: "gap-2.5",
  },
  lg: {
    icon: "h-12 w-12",
    title: "text-2xl",
    subtitle: "text-[11px]",
    gap: "gap-3",
  },
} as const;

export function BrandLogo({
  variant = "light",
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgGradId = `b11-bg-${uid}`;
  const accentGradId = `b11-accent-${uid}`;
  const styles = SIZE_MAP[size];

  const isDark = variant === "dark";

  return (
    <span className={`inline-flex items-center ${styles.gap} ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${styles.icon} shrink-0 drop-shadow-xs`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={bgGradId}
            x1="4"
            y1="2"
            x2="44"
            y2="46"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#be123c" />
            <stop offset="55%" stopColor="#9f1239" />
            <stop offset="100%" stopColor="#4c0519" />
          </linearGradient>
          <linearGradient
            id={accentGradId}
            x1="10"
            y1="10"
            x2="38"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>

        {/* Precision-rounded architectural badge */}
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="11"
          fill={`url(#${bgGradId})`}
        />
        {/* Subtle inner bevel */}
        <rect
          x="3.5"
          y="3.5"
          width="41"
          height="41"
          rx="9.5"
          stroke="white"
          strokeOpacity="0.16"
          strokeWidth="1"
        />

        {/* Architectural gable / structural roof beam */}
        <path
          d="M10.5 20.5L24 10L37.5 20.5L34.9 23.4L24 14.9L13.1 23.4L10.5 20.5Z"
          fill={`url(#${accentGradId})`}
        />

        {/* Left "1" structural pillar */}
        <path
          d="M15.2 24.4L20.7 20.1V36.8H15.2V24.4Z"
          fill="#FFFFFF"
        />

        {/* Right "1" structural pillar */}
        <path
          d="M27.3 20.1L32.8 24.4V36.8H27.3V20.1Z"
          fill="#FFFFFF"
        />

        {/* Subtle foundation datum line */}
        <rect
          x="13"
          y="38.6"
          width="22"
          height="1.4"
          rx="0.7"
          fill="white"
          fillOpacity="0.35"
        />
      </svg>

      {showWordmark && (
        <span className="leading-tight text-left">
          <span
            className={`font-display font-extrabold ${styles.title} tracking-tight block ${
              isDark ? "text-white" : "text-slate-900"
            }`}
          >
            Build 11
          </span>
          <span
            className={`${styles.subtitle} font-semibold uppercase tracking-widest block ${
              isDark ? "text-rose-400" : "text-rose-800"
            }`}
          >
            Matel Group
          </span>
        </span>
      )}
    </span>
  );
}
