"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { InfoHubLogo } from "@/components/brand/InfoHubLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { SessionHeaderLinks } from "@/components/layout/SessionHeaderLinks";

const NAV_LINKS = [
  { href: "/opportunities", label: "Opportunities" },
  { href: "/universities", label: "Universities" },
  { href: "/tutor", label: "Info Hub Tutor" },
  { href: "/mentorship", label: "Mentorship" },
  { href: "/resources", label: "Resources" },
  { href: "/host-families", label: "Host Families" },
  { href: "/champions", label: "Champions" },
  { href: "/about", label: "About" },
];

const FOCUS_RING =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

/**
 * Responsive, low-clutter editorial navigation header.
 *
 * The mobile panel behaves like a modal menu: Escape closes it, focus is
 * trapped between the toggle and the links, outside clicks close it, and the
 * page behind it cannot scroll while it is open.
 */
export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);

  const closeMenu = () => setMobileOpen(false);

  useEffect(() => {
    if (!mobileOpen) return;

    const panel = menuPanelRef.current;
    const header = headerRef.current;
    const panelFocusables = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        ) ?? []
      );
    const focusables = () =>
      [menuButtonRef.current, ...panelFocusables()].filter(
        (item): item is HTMLElement => Boolean(item)
      );

    // Move focus into the menu once it is on screen.
    panelFocusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;

      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (header?.contains(event.target as Node)) return;
      setMobileOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  // Browser back/forward should never leave the menu open on a new page.
  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener("popstate", close);
    return () => window.removeEventListener("popstate", close);
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={closeMenu}
          aria-label="Info Hub Zimbabwe — Home"
          className={`flex shrink-0 items-center rounded-lg ${FOCUS_RING}`}
        >
          <InfoHubLogo variant="horizontal" theme="light" size="md" decorative />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 xl:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2 text-[13px] font-medium text-ink-muted transition-colors hover:bg-canvas-muted hover:text-ink ${FOCUS_RING}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <Suspense fallback={null}>
            <SessionHeaderLinks />
          </Suspense>
          <ThemeToggle />
          <Link
            href="/dashboard"
            className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium text-ink hover:bg-canvas-muted ${FOCUS_RING}`}
          >
            Portal
          </Link>
          <Link
            href="/contact"
            className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-xl bg-primary px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover ${FOCUS_RING}`}
          >
            Get Started
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink xl:hidden ${FOCUS_RING}`}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          ref={menuPanelRef}
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-line bg-canvas px-4 py-4 xl:hidden"
        >
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="flex flex-col gap-1"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                className={`flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-ink hover:bg-canvas-muted ${FOCUS_RING}`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/services"
              onClick={closeMenu}
              className={`flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-ink hover:bg-canvas-muted ${FOCUS_RING}`}
            >
              Services
            </Link>
            <Link
              href="/dashboard"
              onClick={closeMenu}
              className={`flex min-h-11 items-center rounded-lg px-3 text-base font-medium text-ink hover:bg-canvas-muted ${FOCUS_RING}`}
            >
              Portal
            </Link>
            <div onClick={closeMenu}>
              <Suspense fallback={null}>
                <SessionHeaderLinks variant="mobile" />
              </Suspense>
            </div>
            <div className="mt-2">
              <ThemeToggle
                variant="row"
                onSelect={() => {
                  setMobileOpen(false);
                  menuButtonRef.current?.focus();
                }}
              />
            </div>
            <Link
              href="/contact"
              onClick={closeMenu}
              className={`mt-2 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-semibold text-white ${FOCUS_RING}`}
            >
              Book a Consultation
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
