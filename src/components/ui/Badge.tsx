import type { ReactNode } from "react";

type BadgeVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "neutral"
  | "success"
  | "warning";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  // Soft tint + the darker shade of the same hue keeps 12px text at WCAG AA.
  primary: "bg-primary-soft text-primary-on-soft border-primary/20",
  secondary: "bg-secondary-soft text-secondary-on-soft border-secondary/25",
  accent: "bg-accent-soft text-accent-strong border-accent/40",
  neutral: "bg-canvas-muted text-ink-muted border-line",
  success: "bg-success/10 text-success border-success/25",
  warning: "bg-warning/10 text-warning border-warning/25",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

/**
 * Compact editorial pill badge for categories, deadlines, and status tags.
 * Colors are semantic tokens so every variant adapts to light and dark themes.
 */
export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
