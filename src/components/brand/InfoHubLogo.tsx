import React, { useId } from "react";

export type InfoHubLogoVariant = "horizontal" | "stacked" | "mark";
export type InfoHubLogoTheme = "light" | "dark" | "current";
export type InfoHubLogoSize = "sm" | "md" | "lg";

interface InfoHubMarkProps {
  /** Color theme matching the surface behind the mark. */
  theme?: InfoHubLogoTheme;
  /** CSS className for sizing (e.g. "h-9 w-9"). */
  className?: string;
  /** Set true when an adjacent label already describes the brand. */
  decorative?: boolean;
  /** Optional SVG placement/sizing attributes when nested inside another SVG. */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

interface InfoHubLogoProps {
  /** Layout variant: horizontal lockup (navbar), stacked (hero/cards), or mark only. */
  variant?: InfoHubLogoVariant;
  /** Surface theme: light (adapts via tokens), dark (fixed deep surface), or currentColor. */
  theme?: InfoHubLogoTheme;
  /** Preset scale for common UI placements. */
  size?: InfoHubLogoSize;
  /** Show the "Bridging The Information Gap" tagline. */
  showTagline?: boolean;
  /** Additional wrapper classes. */
  className?: string;
  /** Set true when wrapped in a link that already has an accessible label. */
  decorative?: boolean;
}

const SIZE_MAP: Record<
  InfoHubLogoSize,
  { mark: string; title: string; subtitle: string; gap: string }
> = {
  sm: {
    mark: "h-8 w-8",
    title: "text-lg leading-none",
    subtitle: "text-[10px]",
    gap: "gap-2",
  },
  md: {
    mark: "h-10 w-10",
    title: "text-xl leading-none",
    subtitle: "text-[11px]",
    gap: "gap-2.5",
  },
  lg: {
    mark: "h-14 w-14",
    title: "text-2xl leading-none",
    subtitle: "text-xs",
    gap: "gap-3.5",
  },
};

/**
 * Pure-vector Info Hub circuit-brain lightbulb mark aligned with the owner's
 * updated indigo-to-violet gradient mark and 3-bar bulb base.
 */
export function InfoHubMark({
  theme = "light",
  className = "h-10 w-10",
  decorative = false,
  x,
  y,
  width,
  height,
}: InfoHubMarkProps) {
  const uid = useId().replace(/:/g, "");
  const gradId = `infohub-mark-grad-${uid}`;

  const topStop =
    theme === "dark"
      ? "#E0E7FF"
      : theme === "current"
        ? "currentColor"
        : "var(--primary-text)";
  const bottomStop =
    theme === "dark"
      ? "#C4B5FD"
      : theme === "current"
        ? "currentColor"
        : "var(--secondary-text)";
  const nodeColor =
    theme === "dark"
      ? "#FBBF24"
      : theme === "current"
        ? "currentColor"
        : "var(--secondary-text)";

  const strokeRef = theme === "current" ? "currentColor" : `url(#${gradId})`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      x={x}
      y={y}
      width={width}
      height={height}
      className={className}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Info Hub Zimbabwe mark"}
    >
      {theme !== "current" && (
        <defs>
          <linearGradient
            id={gradId}
            x1="32"
            y1="2"
            x2="32"
            y2="61"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor={topStop} />
            <stop offset="100%" stopColor={bottomStop} />
          </linearGradient>
        </defs>
      )}

      {/* Radiating crown rays + synaptic dots */}
      <g stroke={strokeRef} strokeWidth="2.1" strokeLinecap="round">
        <line x1="32" y1="9" x2="32" y2="3.8" />
        <line x1="22.5" y1="11.2" x2="19.5" y2="6.4" />
        <line x1="41.5" y1="11.2" x2="44.5" y2="6.4" />
        <line x1="14.5" y1="17.2" x2="10.2" y2="13.8" />
        <line x1="49.5" y1="17.2" x2="53.8" y2="13.8" />
        <line x1="10.5" y1="26" x2="5.4" y2="25" />
        <line x1="53.5" y1="26" x2="58.6" y2="25" />
        <line x1="12.2" y1="35.2" x2="7.5" y2="37.2" />
        <line x1="51.8" y1="35.2" x2="56.5" y2="37.2" />
      </g>
      <g fill={strokeRef}>
        <circle cx="32" cy="3.3" r="1.9" />
        <circle cx="19" cy="5.8" r="1.7" />
        <circle cx="45" cy="5.8" r="1.7" />
        <circle cx="9.6" cy="13.3" r="1.7" />
        <circle cx="54.4" cy="13.3" r="1.7" />
        <circle cx="4.8" cy="24.8" r="1.6" />
        <circle cx="59.2" cy="24.8" r="1.6" />
        <circle cx="6.9" cy="37.5" r="1.5" />
        <circle cx="57.1" cy="37.5" r="1.5" />
      </g>

      {/* Outer circuit-brain bulb silhouette */}
      <path
        d="M23.8 42.5C22.4 39.4 19.6 37.6 17.5 35.1C15.4 32.6 14.2 29.6 14.2 26.5C14.2 18.2 21.8 12 32 12C42.2 12 49.8 18.2 49.8 26.5C49.8 29.6 48.6 32.6 46.5 35.1C44.4 37.6 41.6 39.4 40.2 42.5"
        stroke={strokeRef}
        strokeWidth="2.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Central bridging stems & symmetrical neural traces */}
      <g
        stroke={strokeRef}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M29.4 42.5V21.5L23.8 16.8" />
        <path d="M34.6 42.5V21.5L40.2 16.8" />
        <path d="M29.4 29L22.6 24.2H18.8" />
        <path d="M34.6 29L41.4 24.2H45.2" />
        <path d="M29.4 35.8L23.8 32.6" />
        <path d="M34.6 35.8L40.2 32.6" />
      </g>

      {/* Synaptic hub nodes */}
      <g fill={nodeColor}>
        <circle cx="23.8" cy="16.8" r="2.1" />
        <circle cx="40.2" cy="16.8" r="2.1" />
        <circle cx="18.8" cy="24.2" r="2.0" />
        <circle cx="45.2" cy="24.2" r="2.0" />
        <circle cx="23.8" cy="32.6" r="2.1" />
        <circle cx="40.2" cy="32.6" r="2.1" />
      </g>

      {/* 3-bar threaded lightbulb base + contact cap */}
      <g stroke={strokeRef} strokeWidth="2.5" strokeLinecap="round">
        <line x1="24" y1="46.5" x2="40" y2="46.5" />
        <line x1="25" y1="50.5" x2="39" y2="50.5" />
        <line x1="26.5" y1="54.5" x2="37.5" y2="54.5" />
      </g>
      <path
        d="M28.6 58H35.4C34.7 60 33.4 61.1 32 61.1C30.6 61.1 29.3 60 28.6 58Z"
        fill={strokeRef}
      />
    </svg>
  );
}

/**
 * Reusable Info Hub Zimbabwe brand lockup following the site's editorial
 * typography (Bricolage Grotesque + DM Sans) and color tokens.
 */
export function InfoHubLogo({
  variant = "horizontal",
  theme = "light",
  size = "md",
  showTagline = false,
  className = "",
  decorative = false,
}: InfoHubLogoProps) {
  const scale = SIZE_MAP[size];

  if (variant === "mark") {
    return (
      <InfoHubMark
        theme={theme}
        className={`${scale.mark} ${className}`.trim()}
        decorative={decorative}
      />
    );
  }

  const titleColor =
    theme === "dark"
      ? "text-white"
      : theme === "current"
        ? "text-current"
        : "text-ink";
  const accentColor =
    theme === "dark"
      ? "text-white"
      : theme === "current"
        ? "text-current"
        : "text-secondary-text";
  const taglineColor =
    theme === "dark"
      ? "text-white/75"
      : theme === "current"
        ? "text-current opacity-80"
        : "text-ink-muted";

  const isStacked = variant === "stacked";

  return (
    <span
      className={`inline-flex ${
        isStacked ? "flex-col items-center text-center" : "items-center"
      } ${scale.gap} ${className}`.trim()}
      aria-hidden={decorative ? "true" : undefined}
    >
      <InfoHubMark
        theme={theme}
        className={`${scale.mark} shrink-0`}
        decorative
      />
      <span
        className={`flex flex-col ${isStacked ? "items-center" : "items-start"}`}
      >
        <span
          className={`whitespace-nowrap font-display font-extrabold tracking-tight ${scale.title} ${titleColor}`}
        >
          Info <span className={accentColor}>Hub</span>
        </span>
        {showTagline && (
          <span
            className={`mt-1 font-sans font-medium italic tracking-wide ${scale.subtitle} ${taglineColor}`}
          >
            Bridging The Information Gap
          </span>
        )}
      </span>
    </span>
  );
}
