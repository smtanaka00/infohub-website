import { Suspense } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { TutorOnboardingView } from "@/components/portal/TutorOnboardingView";
import { getSessionUser } from "@/lib/auth/session";
import { getTutorOnboardingData } from "@/lib/data/tutor-onboarding";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Tutor Onboarding",
  description:
    "Create your Info Hub tutor profile, availability and EcoCash payout destination.",
  path: "/portal/tutor",
  noIndex: true,
});

async function TutorOnboardingContent() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-ink">
          Sign in to onboard as a tutor
        </h2>
        <Link
          href="/login?next=/portal/tutor"
          className="mt-4 inline-block min-h-11 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const hasTutorRole = (user.roles ?? []).some(
    (entry) => entry.role === "tutor"
  );
  if (!hasTutorRole) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-ink">
          A tutor role is required
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-muted">
          Register a new account with the Tutor role, or contact Info Hub if
          your tutor role has not been activated.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
          >
            Register as a Tutor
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

  const data = await getTutorOnboardingData(user.id);
  return (
    <TutorOnboardingView
      data={data}
      userName={user.profile?.full_name ?? user.email}
    />
  );
}

export default function TutorOnboardingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <Badge variant="secondary">0% Commission · Tutor Onboarding</Badge>
      <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
        Your tutor workspace
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-ink-muted">
        Complete your profile, weekly availability and payout destination.
        Info Hub verifies every tutor before the listing appears publicly.
      </p>
      <div className="mt-8">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
              Loading your tutor workspace…
            </div>
          }
        >
          <TutorOnboardingContent />
        </Suspense>
      </div>
    </div>
  );
}
