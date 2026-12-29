import type { ReactNode } from "react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Host Families Portal",
  description:
    "Manage Host Families availability, placements, safeguarding checks, and student accommodation requests.",
  path: "/portal/host-families",
  noIndex: true,
});

export default function HostFamiliesPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
