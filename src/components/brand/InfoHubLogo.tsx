import React from "react";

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
  /** Surface theme: light (cream/white), dark (forest/ink), or currentColor. */
  theme?: InfoHubLogoTheme;
  /** Preset scale for common UI placements. */
  size?: InfoHubLogoSize;
  /** Show the "Bridging the Information Gap" tagline. */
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
 * Crisp, scalable vector mark reimagining the Info Hub circuit-brain lightbulb.
 * Designed for instant rendering at any size from 16px favicons to hero lockups.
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
  // `light` follows the semantic tokens so the mark adapts automatically when
  // the header surface switches to dark; `dark` is for fixed deep surfaces
  // (footer) where the mark must stay light regardless of theme.
  const primary =
    theme === "dark"
      ? "#F1F5F9"
      : theme === "current"
        ? "currentColor"
        : "var(--primary-text)";
  const accent =
    theme === "dark"
      ? "#A78BFA"
      : theme === "current"
        ? "currentColor"
        : "var(--secondary-text)";
  const spark =
    theme === "dark"
      ? "#FBBF24"
      : theme === "current"
        ? "currentColor"
        : "var(--accent)";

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
      {/* Radiating insight & connection rays */}
      <g stroke={spark} strokeWidth="2.2" strokeLinecap="round">
        <line x1="32" y1="9" x2="32" y2="4" />
        <line x1="21.5" y1="11.8" x2="18.8" y2="7.2" />
        <line x1="42.5" y1="11.8" x2="45.2" y2="7.2" />
        <line x1="13.5" y1="19" x2="9.2" y2="16.2" />
        <line x1="50.5" y1="19" x2="54.8" y2="16.2" />
        <line x1="10.2" y1="29.5" x2="5.5" y2="29.5" />
        <line x1="53.8" y1="29.5" x2="58.5" y2="29.5" />
      </g>
      <g fill={accent}>
        <circle cx="32" cy="3.5" r="2" />
        <circle cx="18.3" cy="6.5" r="1.7" />
        <circle cx="45.7" cy="6.5" r="1.7" />
        <circle cx="8.4" cy="15.7" r="1.7" />
        <circle cx="55.6" cy="15.7" r="1.7" />
        <circle cx="4.8" cy="29.5" r="1.7" />
        <circle cx="59.2" cy="29.5" r="1.7" />
      </g>

      {/* Outer circuit-brain bulb silhouette */}
      <path
        d="M23.5 44.5C22.2 41.2 19.5 39.2 17.3 36.6C15.1 34 14 30.8 14 27.5C14 18.9 21.8 12.5 32 12.5C42.2 12.5 50 18.9 50 27.5C50 30.8 48.9 34 46.7 36.6C44.5 39.2 41.8 41.2 40.5 44.5"
        stroke={primary}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Central bridging stems */}
      <g
        stroke={primary}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M29.2 44.5V22.5L23.5 17.5" />
        <path d="M34.8 44.5V22.5L40.5 17.5" />
        {/* Mid neural branches */}
        <path d="M29.2 30.5L22.5 25.5H18.5" />
        <path d="M34.8 30.5L41.5 25.5H45.5" />
        {/* Lower neural branches */}
        <path d="M29.2 37.5L23.5 34.2" />
        <path d="M34.8 37.5L40.5 34.2" />
      </g>

      {/* Synaptic hub nodes */}
      <g fill={accent}>
        <circle cx="23.5" cy="17.5" r="2.2" />
        <circle cx="40.5" cy="17.5" r="2.2" />
        <circle cx="18.5" cy="25.5" r="2.1" />
        <circle cx="45.5" cy="25.5" r="2.1" />
        <circle cx="23.5" cy="34.2" r="2.2" />
        <circle cx="40.5" cy="34.2" r="2.2" />
      </g>

      {/* Threaded lightbulb base */}
      <g stroke={primary} strokeWidth="2.8" strokeLinecap="round">
        <line x1="24.5" y1="49" x2="39.5" y2="49" />
        <line x1="26" y1="53.5" x2="38" y2="53.5" />
      </g>
      <path
        d="M28.5 57.5H35.5C34.8 59.6 33.5 60.8 32 60.8C30.5 60.8 29.2 59.6 28.5 57.5Z"
        fill={accent}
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
        : "text-primary-text";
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
            className={`mt-1 font-sans font-medium tracking-wide ${scale.subtitle} ${taglineColor}`}
          >
            Bridging the Information Gap
          </span>
        )}
      </span>
    </span>
  );
}
