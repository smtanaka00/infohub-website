import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "ghost"
  | "neutral"
  | "danger";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover shadow-sm border border-primary",
  secondary:
    "bg-secondary text-white hover:bg-secondary-hover shadow-sm border border-secondary",
  // Amber is a light surface: dark ink keeps AA contrast; hover flips to the
  // darker shade with white text.
  accent:
    "bg-accent text-ink hover:bg-accent-strong hover:text-white shadow-sm border border-accent",
  neutral:
    "bg-surface text-ink hover:bg-canvas-muted border border-line shadow-xs",
  ghost:
    "bg-transparent text-ink hover:bg-canvas-muted border border-transparent",
  danger:
    "bg-danger text-white hover:opacity-95 shadow-sm border border-danger",
};

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}

/**
 * Editorial button-styled Next.js Link with tactile hover states.
 * Semantic variants adapt automatically to the active light/dark theme.
 */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-150 active:scale-[0.99] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
