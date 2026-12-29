import { Suspense } from "react";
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

async function ChampionsContent() {
  const user = await getSessionUser();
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
