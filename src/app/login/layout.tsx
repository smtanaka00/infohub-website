import type { ReactNode } from "react";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Sign In",
  description:
    "Sign in to your Info Hub Zimbabwe account to manage tutoring, mentorship, rewards, and portal access.",
  path: "/login",
  noIndex: true,
});

export default function LoginLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
