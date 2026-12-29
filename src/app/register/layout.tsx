import type { ReactNode } from "react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Create an Account",
  description:
    "Create a free Info Hub Zimbabwe account as a student, parent, tutor, Opportunity Champion, or Host Family.",
  path: "/register",
  noIndex: true,
});

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
