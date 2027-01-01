import Link from "next/link";
import { InfoHubLogo, InfoHubMark } from "@/components/brand/InfoHubLogo";
import { SocialLinks } from "@/components/layout/SocialLinks";

const FOOTER_COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Opportunities Hub", href: "/opportunities" },
      { label: "University Search", href: "/universities" },
      { label: "Learning Resources", href: "/resources" },
      { label: "Events & Workshops", href: "/events" },
      { label: "Success Stories", href: "/stories" },
    ],
  },
  {
    title: "Programmes",
    links: [
      { label: "Info Hub Tutor (0% Fee)", href: "/tutor" },
      { label: "Mentorship & LMS", href: "/mentorship" },
      { label: "Opportunity Champions", href: "/champions" },
      { label: "Info Hub Host Families", href: "/host-families" },
      { label: "Info Hub Rewards", href: "/rewards" },
    ],
  },
  {
    title: "Organisation",
    links: [
      { label: "About Info Hub", href: "/about" },
      { label: "Consultancy Services", href: "/services" },
      { label: "Contact & Enquiries", href: "/contact" },
    ],
  },
];

/**
 * Editorial footer grounded in deep indigo with clear programme pathways.
 */
export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-brand-deep text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -bottom-16 opacity-[0.05]"
      >
        <InfoHubMark theme="dark" className="h-72 w-72" decorative />
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              Harare, Zimbabwe · All 10 Provinces
            </p>
            <Link
              href="/"
              className="mt-3 inline-flex rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <InfoHubLogo
                variant="horizontal"
                theme="dark"
                size="md"
                showTagline
              />
            </Link>
            <p className="mt-3.5 max-w-sm text-sm leading-relaxed text-white/80">
              Turning information into opportunities for students, tutors,
              teachers, and entrepreneurs.
            </p>
            <div className="mt-5">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                Follow Info Hub
              </p>
              <div className="mt-2.5">
                <SocialLinks tone="dark" />
              </div>
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                {col.title}
              </p>
              <ul className="mt-3 space-y-0.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center rounded text-sm text-white/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-brand-deep"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-6 text-xs text-white/70 sm:flex-row sm:items-center">
          <p>
            © 2026 Info Hub Zimbabwe. Bridging the Information Gap.
          </p>
          <nav aria-label="Legal" className="flex flex-wrap gap-4">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/safeguarding" className="hover:text-white">
              Safeguarding
            </Link>
          </nav>
          <p className="font-mono">
            Built for low-bandwidth access · Zero-commission tutoring
          </p>
        </div>
      </div>
    </footer>
  );
}
