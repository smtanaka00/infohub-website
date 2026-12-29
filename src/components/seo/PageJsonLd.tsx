import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

type PageType = "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";

interface PageJsonLdProps {
  name: string;
  description: string;
  path: `/${string}`;
  type?: PageType;
}

/**
 * Per-page WebPage + BreadcrumbList structured data for public inner pages.
 */
export function PageJsonLd({
  name,
  description,
  path,
  type = "WebPage",
}: PageJsonLdProps) {
  const url = `${SITE_URL}${path}`;

  return (
    <JsonLd
      data={[
        {
          "@context": "https://schema.org",
          "@type": type,
          name,
          description,
          url,
          inLanguage: "en-ZW",
          isPartOf: {
            "@type": "WebSite",
            name: SITE_NAME,
            url: SITE_URL,
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: SITE_URL,
            },
            {
              "@type": "ListItem",
              position: 2,
              name,
              item: url,
            },
          ],
        },
      ]}
    />
  );
}
