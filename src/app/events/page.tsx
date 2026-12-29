import { Calendar, MapPin } from "lucide-react";
import { UPCOMING_EVENTS } from "@/data/site-content";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata = buildMetadata({
  title: "Events & Workshops",
  description:
    "Join Info Hub Zimbabwe scholarship information sessions, ZIMSEC & Cambridge study clinics, career workshops, and Opportunity Champions trainings.",
  path: "/events",
});

export default function EventsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Events & Workshops"
        description="Join Info Hub Zimbabwe scholarship information sessions, ZIMSEC & Cambridge study clinics, career workshops, and Opportunity Champions trainings."
        path="/events"
        type="CollectionPage"
      />
      <JsonLd
        data={UPCOMING_EVENTS.map((event) => ({
          "@context": "https://schema.org",
          "@type": "Event",
          name: event.title,
          description: event.summary,
          startDate: event.startDate,
          eventAttendanceMode:
            event.attendanceMode === "online"
              ? "https://schema.org/OnlineEventAttendanceMode"
              : event.attendanceMode === "mixed"
                ? "https://schema.org/MixedEventAttendanceMode"
                : "https://schema.org/OfflineEventAttendanceMode",
          location:
            event.attendanceMode === "online"
              ? { "@type": "VirtualLocation", url: SITE_URL }
              : {
                  "@type": "Place",
                  name: event.locationName,
                  address: {
                    "@type": "PostalAddress",
                    addressLocality: "Harare",
                    addressCountry: "ZW",
                  },
                },
          organizer: {
            "@type": "Organization",
            name: SITE_NAME,
            url: SITE_URL,
          },
          isAccessibleForFree: true,
        }))}
      />

      <div className="max-w-3xl">
        <Badge variant="secondary">Events & Workshops</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Learn live with mentors, tutors, and peers.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-muted">
          Workshops, scholarship briefings, parent meetings, and educator
          training sessions designed for high participation and low-bandwidth
          access.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {UPCOMING_EVENTS.map((ev) => (
          <article
            key={ev.id}
            className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="primary">{ev.category}</Badge>
                <span className="font-mono text-xs text-secondary-text">
                  {ev.fee}
                </span>
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-ink">
                {ev.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {ev.summary}
              </p>
            </div>

            <div className="mt-6 space-y-3 border-t border-line pt-4">
              <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                <Calendar className="h-3.5 w-3.5 text-primary-text" />
                <span>{ev.date}</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-primary-text" />
                <span>{ev.format}</span>
              </div>
              <ButtonLink href="/contact" variant="secondary" className="w-full">
                Register Interest
              </ButtonLink>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
