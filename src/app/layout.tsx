import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  DM_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { SiteJsonLd } from "@/components/seo/SiteJsonLd";
import { SITE_URL } from "@/lib/seo";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8FAFC" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1020" },
  ],
};

export const metadata: Metadata = {
  title: {
    default: "Info Hub Zimbabwe | Bridging the Information Gap",
    template: "%s | Info Hub Zimbabwe",
  },
  description:
    "Zimbabwe's digital gateway to scholarships, university admissions, 0%-commission tutoring, mentorship, Opportunity Champions, and volunteer Host Families.",
  metadataBase: new URL(SITE_URL),
  applicationName: "Info Hub Zimbabwe",
  category: "education",
  ...(process.env.GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } }
    : {}),
  openGraph: {
    title: "Info Hub Zimbabwe — Bridging the Information Gap",
    description:
      "Turning information into opportunities for Zimbabwean students, tutors, educators, and entrepreneurs.",
    type: "website",
    locale: "en_ZW",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Info Hub Zimbabwe — Bridging the Information Gap",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Info Hub Zimbabwe — Bridging the Information Gap",
    description:
      "Scholarships, 0%-commission tutoring, mentorship, and volunteer host families for Zimbabwean students.",
    images: ["/twitter-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-ZW"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable} h-full`}
      suppressHydrationWarning
    >
      <head>
        {/* Runs synchronously before first paint so the saved/system theme
            never flashes. Keep in sync with ThemeProvider. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var k="infohub-theme";var s=localStorage.getItem(k);var m=window.matchMedia("(prefers-color-scheme: dark)").matches;var d=s==="dark"||((!s||s==="system")&&m);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";var c=d?"#0B1020":"#F8FAFC";document.querySelectorAll('meta[name="theme-color"]').forEach(function(e){e.setAttribute("content",c)});}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <SiteJsonLd />
        <ThemeProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-1 outline-none"
          >
            {children}
          </main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
