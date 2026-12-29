import type { Metadata } from "next";

export const SITE_URL = "https://infohubzim.com";
export const SITE_NAME = "Info Hub Zimbabwe";
export const SITE_TAGLINE = "Bridging the Information Gap";
export const DEFAULT_DESCRIPTION =
  "Zimbabwe's digital gateway to verified scholarships, university admissions, 0%-commission tutoring, mentorship, Opportunity Champions, and volunteer Host Families.";

export const SOCIAL_IMAGE_PATH = "/opengraph-image";
export const TWITTER_IMAGE_PATH = "/twitter-image";

interface BuildMetadataInput {
  title: string;
  description: string;
  path: "/" | `/${string}`;
  /** Private/auth pages should never be indexed. */
  noIndex?: boolean;
  keywords?: string[];
  /** Use when the title already contains the site name. */
  absoluteTitle?: boolean;
}

/**
 * Single source of truth for page metadata: title, description, canonical,
 * OpenGraph, Twitter and robots. `metadataBase` in the root layout resolves
 * relative image URLs to https://infohubzim.com.
 */
export function buildMetadata({
  title,
  description,
  path,
  noIndex = false,
  keywords,
  absoluteTitle = false,
}: BuildMetadataInput): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    ...(noIndex
      ? { robots: { index: false, follow: false, nocache: true } }
      : { alternates: { canonical: url } }),
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_ZW",
      type: "website",
      images: [
        {
          url: SOCIAL_IMAGE_PATH,
          width: 1200,
          height: 630,
          alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [TWITTER_IMAGE_PATH],
    },
  };
}
