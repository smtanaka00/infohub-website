import { Suspense } from "react";
import { Badge } from "@/components/ui/Badge";
import { DonorsPortalView } from "@/components/portal/DonorsPortalView";
import { getSessionUser } from "@/lib/auth/session";
import { getDonorData } from "@/lib/data/donors";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Donor Portal",
  description:
    "Anonymised donor matching portal for verified Info Hub Zimbabwe student assistance cases.",
  path: "/portal/donors",
  noIndex: true,
});

async function DonorsContent() {
  const user = await getSessionUser();
  const data = await getDonorData(user?.id ?? null);

  return (
    <DonorsPortalView
      signedIn={Boolean(user)}
      data={data}
      userName={user?.profile?.full_name ?? user?.email ?? null}
    />
  );
}

export default function DonorsPortalPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Badge variant="primary">Anonymised Donor Matching</Badge>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">
          Verified Student Assistance Cases
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          All cases are verified by Info Hub Zimbabwe and anonymised to protect
          student privacy. Donors never receive unrestricted access to student
          identities or private records.
        </p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
              Loading verified cases…
            </div>
          }
        >
          <DonorsContent />
        </Suspense>
      </div>
    </div>
  );
}
