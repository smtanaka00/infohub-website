import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { LearningPortalView } from "@/components/portal/LearningPortalView";
import { getSessionUser } from "@/lib/auth/session";
import { EMPTY_LEARNING, getLearningData } from "@/lib/data/learning";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Student Learning Portal (LMS)",
  description:
    "Paid Mentorship Student Learning Portal for active Info Hub Zimbabwe cohort participants.",
  path: "/portal/learning",
  noIndex: true,
});

async function LearningPortalContent() {
  const user = await getSessionUser();
  const data = user ? await getLearningData(user.id) : EMPTY_LEARNING;
  return <LearningPortalView data={data} signedIn={Boolean(user)} />;
}

export default function LearningPortalPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-3xl">
        <Badge variant="accent">Paid Mentorship LMS</Badge>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
          Student Learning Portal
        </h1>
      </div>
      <Suspense
        fallback={
          <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
            Loading your learning portal…
          </div>
        }
      >
        <LearningPortalContent />
      </Suspense>
    </div>
  );
}
