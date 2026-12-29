"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export interface AdminNavLink {
  href: string;
  label: string;
}

export function AdminNav({ links }: { links: AdminNavLink[] }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin sections"
      className="flex gap-1 overflow-x-auto border-b border-line pb-3"
    >
      {links.map((link) => {
        const active =
          link.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`inline-flex min-h-9 shrink-0 items-center rounded-lg px-3 text-xs font-semibold transition-colors ${
              active
                ? "bg-primary text-white"
                : "text-ink-muted hover:bg-canvas-muted hover:text-ink"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
