import type { ReactNode } from "react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Champions Portal",
  description:
    "Confidential Opportunity Champions portal for school workshop reports and student financial assistance referrals.",
  path: "/portal/champions",
  noIndex: true,
});

export default function ChampionsPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>{children}</>;
}
