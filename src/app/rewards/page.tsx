import { Suspense } from "react";
import { Award, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { getSessionUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata = buildMetadata({
  title: "Info Hub Rewards",
  description:
    "Earn Info Hub Rewards points for completed tutoring lessons, workshops, learning milestones, and attendance streaks.",
  path: "/rewards",
});

const REWARD_ACTIVITIES = [
  { activity: "Completed tutoring lesson", points: 10 },
  { activity: "Info Hub workshop", points: 20 },
  { activity: "Learning milestone", points: 15 },
  { activity: "Four-week attendance streak", points: 25 },
  { activity: "Mentorship milestone", points: 20 },
  { activity: "Verified feedback", points: 5 },
];

async function RewardsBalance() {
  const user = await getSessionUser();
  let points = 0;
  let recent: Array<{ activity: string; delta: number; createdAt: string }> = [];

  if (user) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("reward_transactions")
        .select("activity_type, points_delta, created_at")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false })
        .limit(6);
      for (const row of (data ?? []) as Array<Record<string, unknown>>) {
        points += Number(row.points_delta ?? 0);
      }
      recent = ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
        activity: String(row.activity_type).replaceAll("_", " "),
        delta: Number(row.points_delta ?? 0),
        createdAt: String(row.created_at),
      }));
    }
  }

  return (
    <div className="mt-8 rounded-2xl border border-line bg-surface p-6">
      {user ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
                Your rewards balance
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-ink">
                {points} pts
              </p>
            </div>
            <ButtonLink href="/dashboard" variant="primary">
              Open Dashboard
            </ButtonLink>
          </div>
          {recent.length > 0 ? (
            <ul className="mt-4 divide-y divide-line">
              {recent.map((entry, index) => (
                <li
                  key={`${entry.activity}-${index}`}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="capitalize text-ink">{entry.activity}</span>
                  <span className="font-mono text-xs font-semibold text-primary-text">
                    +{entry.delta} pts
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-ink-muted">
              No rewards yet. Complete a tutoring lesson or mentorship milestone
              to start earning.
            </p>
          )}
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            Sign in to see your live Info Hub Rewards balance and history.
          </p>
          <ButtonLink href="/login" variant="primary">
            Sign In
          </ButtonLink>
        </div>
      )}
    </div>
  );
}

export default function RewardsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Info Hub Rewards"
        description="Earn Info Hub Rewards points for completed tutoring lessons, workshops, learning milestones, and attendance streaks."
        path="/rewards"
        type="WebPage"
      />

      <div className="max-w-3xl">
        <Badge variant="accent">Learn. Participate. Excel.</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Info Hub Rewards
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-muted">
          Consistent participation pays off. Verified tutoring attendance,
          workshops, and mentorship milestones earn points redeemable for
          selected workshops, study packs, and priority programme access.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted">
            Loading your rewards…
          </div>
        }
      >
        <RewardsBalance />
      </Suspense>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-line bg-surface lg:col-span-7">
          <div className="border-b border-line bg-canvas-muted px-6 py-4">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
              Verified Activity Points
            </h2>
          </div>
          <dl className="divide-y divide-line px-6">
            {REWARD_ACTIVITIES.map((row) => (
              <div
                key={row.activity}
                className="flex items-center justify-between py-4 text-sm"
              >
                <dt className="font-medium text-ink">{row.activity}</dt>
                <dd className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary-text">
                  <Award className="h-4 w-4 text-secondary-text" />+{row.points}{" "}
                  pts
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <Sparkles className="h-5 w-5 text-secondary-text" />
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              What Points Unlock
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>• Free selected academic & career workshops</li>
              <li>• Scholarship & revision resource packs</li>
              <li>• Mentorship & event discounts</li>
              <li>• Priority access to selected Info Hub programmes</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-primary-soft p-6">
            <ShieldCheck className="h-5 w-5 text-primary-text" />
            <h2 className="mt-3 font-display text-lg font-bold text-ink">
              Fairness & Duplicate Protection
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-on-soft">
              Rewards are linked strictly to verified participation and
              protected against duplicate claims. Legitimate absences caused by
              connectivity or electricity disruptions are never unfairly
              penalised.
            </p>
            <div className="mt-4">
              <ButtonLink href="/dashboard" variant="primary">
                View My Rewards in Portal
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
