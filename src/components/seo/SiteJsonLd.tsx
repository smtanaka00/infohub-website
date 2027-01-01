import { JsonLd } from "@/components/seo/JsonLd";
import { SOCIAL_LINKS } from "@/data/social";
import {
  DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/seo";

/**
 * Site-wide Organization + WebSite structured data rendered in the root layout.
 */
export function SiteJsonLd() {
  return (
    <JsonLd
      data={[
        {
          "@context": "https://schema.org",
          "@type": ["Organization", "EducationalOrganization"],
          name: SITE_NAME,
          alternateName: "Info Hub",
          url: SITE_URL,
          logo: `${SITE_URL}/icon.svg`,
          description: DEFAULT_DESCRIPTION,
          slogan: SITE_TAGLINE,
          areaServed: {
            "@type": "Country",
            name: "Zimbabwe",
          },
          knowsLanguage: ["en", "sn"],
          sameAs: SOCIAL_LINKS.map((link) => link.href),
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "customer support",
            url: `${SITE_URL}/contact`,
            availableLanguage: ["English", "Shona"],
          },
        },
        {
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description: DEFAULT_DESCRIPTION,
          inLanguage: "en-ZW",
          publisher: {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
          },
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_URL}/universities?q={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        },
      ]}
    />
  );
}
