import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { ChampionsPortalView } from "@/components/portal/ChampionsPortalView";
import { getSessionUser } from "@/lib/auth/session";
import { getChampionData } from "@/lib/data/champions";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Champions Portal",
  description:
    "Confidential Opportunity Champions portal for school workshop reports and student financial assistance referrals.",
  path: "/portal/champions",
  noIndex: true,
});

function ChampionRoleRequired() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-8 text-center">
      <h2 className="font-display text-2xl font-bold text-ink">
        A champion role is required
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-ink-muted">
        This portal is for teachers and school staff registered as Opportunity
        Champions. Create a free account with the Champion role to submit
        confidential referrals and workshop reports.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          Register as a Champion
        </Link>
        <Link
          href="/contact"
          className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink"
        >
          Contact Info Hub
        </Link>
      </div>
    </div>
  );
}

async function ChampionsContent() {
  const user = await getSessionUser();
  const hasChampionRole = (user?.roles ?? []).some(
    (entry) => entry.role === "champion"
  );

  if (user && !hasChampionRole) {
    return <ChampionRoleRequired />;
  }

  const data = user
    ? await getChampionData(user.id)
    : { profile: null, referrals: [], reports: [] };

  return (
    <ChampionsPortalView
      signedIn={Boolean(user)}
      data={data}
      userName={user?.profile?.full_name ?? user?.email ?? null}
    />
  );
}

export default function ChampionsPortalPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Badge variant="secondary">Opportunity Champions Portal</Badge>
      <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
        School Outreach & Confidential Referrals
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Submit confidential student financial assistance referrals or log
        school-based scholarship and career guidance workshops.
      </p>

      <div className="mt-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
              Loading your champion workspace…
            </div>
          }
        >
          <ChampionsContent />
        </Suspense>
      </div>
    </div>
  );
}
