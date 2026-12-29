import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

type ChangeFrequency = "daily" | "weekly" | "monthly";

const PUBLIC_ROUTES: Array<{
  path: string;
  changeFrequency: ChangeFrequency;
  priority: number;
}> = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/opportunities", changeFrequency: "daily", priority: 0.9 },
  { path: "/universities", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tutor", changeFrequency: "weekly", priority: 0.9 },
  { path: "/mentorship", changeFrequency: "weekly", priority: 0.9 },
  { path: "/resources", changeFrequency: "weekly", priority: 0.8 },
  { path: "/events", changeFrequency: "weekly", priority: 0.8 },
  { path: "/host-families", changeFrequency: "monthly", priority: 0.8 },
  { path: "/champions", changeFrequency: "monthly", priority: 0.8 },
  { path: "/services", changeFrequency: "monthly", priority: 0.7 },
  { path: "/stories", changeFrequency: "monthly", priority: 0.7 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/rewards", changeFrequency: "monthly", priority: 0.6 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.3 },
  { path: "/terms", changeFrequency: "monthly", priority: 0.3 },
  { path: "/safeguarding", changeFrequency: "monthly", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  // Update when public content changes; keeps the sitemap statically generated.
  const lastModified = new Date("2026-12-28");

  return PUBLIC_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
