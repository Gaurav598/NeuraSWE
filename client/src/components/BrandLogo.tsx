import { useId } from "react";

/**
 * Custom geometric NeuraSWE brand mark — mirrors client/public/favicon.svg
 * with animated neural-branch vertices. Represents: Issue -> Reason -> PR.
 */
export function BrandLogo({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`group/logo shrink-0 drop-shadow-[0_4px_14px_rgba(14,165,233,0.28)] transition-transform duration-300 hover:scale-[1.06] ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={`bg-${uid}`}
          x1="4"
          y1="2"
          x2="60"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#162238" />
          <stop offset="52%" stopColor="#0e1626" />
          <stop offset="100%" stopColor="#0a2626" />
        </linearGradient>
        <linearGradient
          id={`stroke-${uid}`}
          x1="16"
          y1="14"
          x2="48"
          y2="50"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
        <linearGradient
          id={`ring-${uid}`}
          x1="0"
          y1="0"
          x2="64"
          y2="64"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="50%" cy="22%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#bg-${uid})`} />
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#glow-${uid})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke={`url(#ring-${uid})`}
        strokeWidth="1.5"
      />

      {/* Geometric N neural-branch path */}
      <path
        d="M19 46V19.5C19 18.1 20.7 17.4 21.7 18.4L42.3 45.6C43.3 46.6 45 45.9 45 44.5V18"
        stroke={`url(#stroke-${uid})`}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Subtle PR merge branch arc */}
      <path
        d="M19 32C25 32 28 24 34 24"
        stroke="#38bdf8"
        strokeOpacity="0.5"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Vertices */}
      <circle cx="19" cy="46" r="4" fill="#0e1626" stroke="#38bdf8" strokeWidth="2.6" />
      <circle cx="34" cy="24" r="3.2" fill="#22d3ee" className="logo-node-pulse" />
      <circle cx="45" cy="18" r="4.2" fill="#0e1626" stroke="#34d399" strokeWidth="2.6" />
      <circle
        cx="45"
        cy="18"
        r="1.6"
        fill="#34d399"
        className="logo-node-pulse"
        style={{ animationDelay: "1.4s" }}
      />
    </svg>
  );
}
