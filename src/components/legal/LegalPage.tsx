import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

export function LegalPage({
  badge,
  title,
  intro,
  updated,
  sections,
}: {
  badge: string;
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Badge variant="primary">{badge}</Badge>
      <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
        {title}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-ink-muted">{intro}</p>
      <p className="mt-2 font-mono text-xs text-ink-muted">
        Last updated: {updated}
      </p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-bold text-ink">
              {section.heading}
            </h2>
            <div className="mt-2 space-y-2 text-sm leading-relaxed text-ink-muted">
              {section.body}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
