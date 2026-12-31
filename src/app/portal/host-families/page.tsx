import { Suspense } from "react";
import Link from "next/link";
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

const HOST_PORTAL_ROLES = new Set([
  "host_individual",
  "host_institution",
  "coordinator",
  "student",
]);

function HostRoleRequired() {
  return (
    <div className="rounded-2xl border border-line bg-surface p-8 text-center">
      <h2 className="font-display text-2xl font-bold text-ink">
        A host or student role is required
      </h2>
      <p className="mx-auto mt-2 max-w-xl text-sm text-ink-muted">
        This portal is for host families, volunteer coordinators, and students
        requesting free accommodation. Create a free account with the matching
        role to continue.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <Link
          href="/register"
          className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white"
        >
          Create an Account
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

async function HostFamiliesContent() {
  const user = await getSessionUser();
  const canUsePortal = (user?.roles ?? []).some((entry) =>
    HOST_PORTAL_ROLES.has(entry.role)
  );

  if (user && !canUsePortal) {
    return <HostRoleRequired />;
  }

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
