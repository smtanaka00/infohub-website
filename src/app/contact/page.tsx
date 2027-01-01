import { MapPin, Mail, Clock, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ContactForm } from "@/components/contact/ContactForm";
import { SocialLinks } from "@/components/layout/SocialLinks";
import { WHATSAPP_LINK } from "@/data/social";
import { buildMetadata } from "@/lib/seo";
import { PageJsonLd } from "@/components/seo/PageJsonLd";

export const metadata = buildMetadata({
  title: "Contact & Consultations",
  description:
    "Get in touch with Info Hub Zimbabwe for university admissions, scholarship guidance, tutoring, mentorship, Host Families, or Opportunity Champions.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <PageJsonLd
        name="Contact & Consultations"
        description="Get in touch with Info Hub Zimbabwe for university admissions, scholarship guidance, tutoring, mentorship, Host Families, or Opportunity Champions."
        path="/contact"
        type="ContactPage"
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Badge variant="primary">Contact Info Hub</Badge>
          <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
            Let’s plan your next step.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Whether you are applying for a scholarship, registering as a 0%
            commission tutor, volunteering as an Opportunity Champion, or
            joining Host Families—reach out directly.
          </p>

          <div className="mt-8 space-y-4 rounded-2xl border border-line bg-surface p-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-secondary-text" />
              <div>
                <p className="font-semibold text-ink">Headquarters</p>
                <p className="text-ink-muted">
                  Harare, Zimbabwe · Serving all 10 provinces
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-secondary-text" />
              <div>
                <p className="font-semibold text-ink">Enquiries</p>
                <p className="text-ink-muted">info@infohubzim.org</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-secondary-text" />
              <div>
                <p className="font-semibold text-ink">WhatsApp</p>
                <a
                  href={WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-ink-muted hover:text-primary-text hover:underline"
                >
                  Chat with us on +263 71 444 8210
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-secondary-text" />
              <div>
                <p className="font-semibold text-ink">Response Window</p>
                <p className="text-ink-muted">
                  Monday – Friday · 08:00 – 17:00 CAT
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-secondary-text">
              Follow Info Hub
            </p>
            <div className="mt-2.5">
              <SocialLinks tone="light" showLabels />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
