import { Home, Church, UserCheck, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";

export const metadata = buildMetadata({
  title: "Free Student Host Families Network",
  description:
    "Strictly free, voluntary national accommodation network across all 10 provinces of Zimbabwe for students travelling for exams, passports, and university interviews.",
  path: "/host-families",
});

const PROVINCES = [
  "Harare",
  "Bulawayo",
  "Manicaland (Mutare)",
  "Midlands (Gweru)",
  "Masvingo",
  "Mashonaland Central (Bindura)",
  "Mashonaland East (Marondera)",
  "Mashonaland West (Chinhoyi)",
  "Matabeleland North (Lupane)",
  "Matabeleland South (Gwanda)",
];

export default function HostFamiliesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Free Student Host Families Network"
        description="Strictly free, voluntary national accommodation network across all 10 provinces of Zimbabwe for students travelling for exams, passports, and university interviews."
        path="/host-families"
        type="WebPage"
      />

      <div className="max-w-3xl">
        <Badge variant="primary">100% Free & Voluntary · All 10 Provinces</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Info Hub Host Families
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Zimbabwe’s national volunteer accommodation network connecting
          students travelling from rural or underserved communities with
          verified families, churches, and approved institutions—completely free
          of charge.
        </p>
        <p className="mt-2 font-mono text-xs text-secondary-text">
          No rent, no accommodation fees, no paid listings, and no booking
          commissions are ever permitted.
        </p>
      </div>

      {/* 4 Distinct Pathways */}
      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {[
          {
            icon: Home,
            badge: "Pathway 1",
            title: "Become an Individual / Family Host",
            desc: "Offer a spare bedroom, guest room, or cottage voluntarily for students sitting exams, collecting passports, or attending interviews.",
            cta: "Apply as Family Host",
          },
          {
            icon: Church,
            badge: "Pathway 2",
            title: "Register a Church / Institutional Host",
            desc: "Churches, faith-based organisations, and community institutions offering verified guest rooms or mission houses free of charge.",
            cta: "Register Institution",
          },
          {
            icon: UserCheck,
            badge: "Pathway 3",
            title: "Become a Volunteer Coordinator",
            desc: "Support local host recruitment, physical assessment visits, and arrival check-ins in your province, city, or town.",
            cta: "Apply as Coordinator",
          },
          {
            icon: ShieldAlert,
            badge: "Pathway 4",
            title: "Request Student Accommodation",
            desc: "Eligible students (or parents/guardians for under-18s) can submit a verified travel request for central Info Hub matching.",
            cta: "Request Accommodation",
          },
        ].map((p) => {
          const Icon = p.icon;
          return (
            <div
              key={p.title}
              className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Badge variant="neutral">{p.badge}</Badge>
                  <Icon className="h-5 w-5 text-primary-text" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-ink">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {p.desc}
                </p>
              </div>
              <div className="mt-5">
                <ButtonLink href="/portal/host-families" variant="secondary">
                  {p.cta}
                </ButtonLink>
              </div>
            </div>
          );
        })}
      </div>

      {/* Safeguarding & National Coverage */}
      <div className="mt-12 grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-line bg-surface p-6 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-ink">
            Safeguarding & Central Matching
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-ink-muted">
            <li>
              • <strong className="text-ink">No public directory:</strong> Host
              home addresses and student details remain strictly private and are
              disclosed only after central Info Hub approval.
            </li>
            <li>
              • <strong className="text-ink">Physical verification:</strong>{" "}
              Every individual and institutional host undergoes identity,
              reference, and physical property assessment before matching.
            </li>
            <li>
              • <strong className="text-ink">Age-appropriate pathways:</strong>{" "}
              Adult students (18+) are piloted first; under-18 placements
              require written guardian consent, verified guardian ID, and
              approved child-safeguarding oversight.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-line bg-canvas-muted p-6 lg:col-span-5">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
            National Coverage (All 10 Provinces)
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {PROVINCES.map((prov) => (
              <Badge key={prov} variant="neutral">
                {prov}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
