"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "@/components/theme/ThemeProvider";

const THEME_META: Record<
  Theme,
  { label: string; next: Theme; Icon: typeof Sun }
> = {
  system: { label: "System", next: "light", Icon: Monitor },
  light: { label: "Light", next: "dark", Icon: Sun },
  dark: { label: "Dark", next: "system", Icon: Moon },
};

interface ThemeToggleProps {
  /** `icon` for the desktop header, `row` for the mobile menu. */
  variant?: "icon" | "row";
  /** Called after a new theme is chosen (used to close the mobile menu). */
  onSelect?: () => void;
}

/**
 * Cycles System → Light → Dark so users can always return to following their
 * device preference. The icon/label describe the current choice and the
 * aria-label announces the next one.
 */
export function ThemeToggle({ variant = "icon", onSelect }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  // The server cannot know the stored theme; keep the server/first client
  // render identical (System) and reveal the real choice after hydration.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const current = mounted ? theme : "system";
  const { label, next, Icon } = THEME_META[current];
  const description = `Theme: ${label}. Switch to ${next}.`;

  const handleClick = () => {
    setTheme(next);
    onSelect?.();
  };

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={description}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-canvas-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
      >
        <span className="inline-flex items-center gap-2.5">
          <Icon className="h-4.5 w-4.5 text-primary-text" aria-hidden="true" />
          Theme: {label}
        </span>
        <span className="font-mono text-[11px] font-normal text-ink-muted">
          {next === "system" ? "Use device" : next}
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={description}
      title={description}
      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:bg-canvas-muted hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
