import { BookOpen, HeartHandshake, School } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";

export const metadata = buildMetadata({
  title: "Opportunity Champions for Teachers",
  description:
    "Equipping Zimbabwean teachers in rural and underserved schools with scholarship manuals, career workshop toolkits, and confidential student financial assistance referrals.",
  path: "/champions",
});

export default function ChampionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Opportunity Champions for Teachers"
        description="Equipping Zimbabwean teachers in rural and underserved schools with scholarship manuals, career workshop toolkits, and confidential student financial assistance referrals."
        path="/champions"
        type="WebPage"
      />

      <div className="max-w-3xl">
        <Badge variant="secondary">
          One Teacher. Hundreds of Possibilities.
        </Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Opportunity Champions
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          A volunteer initiative equipping teachers—especially in rural and
          underserved schools—with verified scholarship guides, career
          awareness materials, and a confidential referral pathway for students
          facing financial barriers.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/register" variant="primary">
            Register as a Champion
          </ButtonLink>
          <ButtonLink href="/portal/champions" variant="secondary">
            Open Champion Portal
          </ButtonLink>
        </div>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {[
          {
            icon: BookOpen,
            title: "Training & Practical Toolkits",
            desc: "Receive scholarship manuals, recommendation letter toolkits, apprenticeship guides, and workshop slide decks.",
          },
          {
            icon: School,
            title: "School-Based Workshops",
            desc: "Run career guidance and deadline-awareness sessions directly in your school with Info Hub backing and recognition certificates.",
          },
          {
            icon: HeartHandshake,
            title: "Confidential Student Referrals",
            desc: "Refer eligible students needing exam fees, application fees, connectivity, or materials for Info Hub verification and anonymised donor matching.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-line bg-surface p-6"
            >
              <Icon className="h-6 w-6 text-secondary-text" />
              <h2 className="mt-4 font-display text-xl font-bold text-ink">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
