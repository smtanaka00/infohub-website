import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { HostFamiliesPortalView } from "@/components/portal/HostFamiliesPortalView";
import { getSessionUser } from "@/lib/auth/session";
import { getHostData } from "@/lib/data/hosts";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Host Families Portal",
  description:
    "Manage Host Families availability, placements, safeguarding checks, and student accommodation requests.",
  path: "/portal/host-families",
  noIndex: true,
});

async function HostFamiliesContent() {
  const user = await getSessionUser();
  const data = user
    ? await getHostData(user.id)
    : { host: null, coordinator: null, requests: [] };

  return (
    <HostFamiliesPortalView
      signedIn={Boolean(user)}
      data={data}
      userName={user?.profile?.full_name ?? user?.email ?? null}
    />
  );
}

export default function HostFamiliesPortalPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Badge variant="primary">
        100% Free & Voluntary · All 10 Provinces
      </Badge>
      <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
        Host Families Intake & Matching
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        Select your pathway below. All hosts and coordinators undergo central
        Info Hub verification and safeguarding review before any match is
        authorised.
      </p>

      <div className="mt-6">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
              Loading your Host Families workspace…
            </div>
          }
        >
          <HostFamiliesContent />
        </Suspense>
      </div>
    </div>
  );
}
