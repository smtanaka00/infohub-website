import type { ReactNode } from "react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Donor Portal",
  description:
    "Anonymised donor matching portal for verified Info Hub Zimbabwe student assistance cases.",
  path: "/portal/donors",
  noIndex: true,
});

export default function DonorPortalLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
