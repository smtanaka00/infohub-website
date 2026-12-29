import { LegalPage } from "@/components/legal/LegalPage";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description:
    "How Info Hub Zimbabwe collects, uses, shares and protects student, parent, tutor, host and donor information.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <>
      <PageJsonLd
        name="Privacy Policy"
        description="How Info Hub Zimbabwe collects, uses, shares and protects personal information."
        path="/privacy"
        type="WebPage"
      />
      <LegalPage
        badge="Privacy"
        title="Privacy Policy"
        intro="Info Hub Zimbabwe processes personal information to connect students, parents, tutors, teachers, hosts and donors with education opportunities. We minimise what we collect and restrict access with database-level security."
        updated="29 December 2026"
        sections={[
          {
            heading: "Who we are",
            body: (
              <p>
                Info Hub Zimbabwe is an education, opportunities and development
                consultancy based in Harare, Zimbabwe. Questions about this
                policy can be sent to{" "}
                <a href="mailto:info@infohubzim.com" className="font-semibold text-primary-text underline">
                  info@infohubzim.com
                </a>
                .
              </p>
            ),
          },
          {
            heading: "Information we collect",
            body: (
              <ul className="list-disc space-y-1 pl-5">
                <li>Account and profile details: name, email, role, city, province and optional mobile number.</li>
                <li>Tutoring bookings, attendance, lesson completion, rewards and reviews.</li>
                <li>Mentorship enrolment, module progress and assignment submissions.</li>
                <li>Opportunity Champion referrals, including school, academic level, need category and consent status.</li>
                <li>Host Family applications, private addresses (admin-only) and accommodation requests.</li>
                <li>Donor profile and commitment records, and anonymised case matching.</li>
                <li>Contact enquiries and optional email delivery metadata.</li>
                <li>Technical logs required to operate and secure the service.</li>
              </ul>
            ),
          },
          {
            heading: "Why we use it",
            body: (
              <p>
                We use information to provide accounts and dashboards, match
                students with tutors and mentors, verify hosts and champions,
                process consented links, publish anonymised donor cases,
                prevent double bookings and fraud, respond to enquiries, and
                meet safeguarding and legal obligations.
              </p>
            ),
          },
          {
            heading: "Consent, minors and safeguarding",
            body: (
              <p>
                Parent and guardian links require verified consent. Under-18
                accommodation requests require written guardian consent.
                Champions must confirm student or guardian consent before
                submitting a confidential referral. Parents do not
                automatically receive private student-mentor messages.
              </p>
            ),
          },
          {
            heading: "Sharing",
            body: (
              <p>
                Tutors see the booking details needed to deliver a lesson.
                Parents see consented schedules, attendance and rewards. Donors
                see anonymised cases with no student identity or school name.
                We use service providers for hosting, database, email and
                payments (for example Supabase, Vercel and Resend) under their
                security terms. We may disclose information where required by
                law or to protect a person&apos;s safety.
              </p>
            ),
          },
          {
            heading: "Retention and security",
            body: (
              <p>
                We keep account and programme records for as long as needed to
                operate the service, meet safeguarding and financial
                obligations, and resolve disputes. Access is restricted with
                PostgreSQL Row-Level Security, server-side role checks and
                private views. Financial and booking records may prevent
                immediate self-deletion; contact us for a safe deletion.
              </p>
            ),
          },
          {
            heading: "Your rights",
            body: (
              <p>
                You may request access, correction or deletion of your personal
                information, withdraw consent where applicable, or object to
                processing. Use{" "}
                <a href="/account" className="font-semibold text-primary-text underline">
                  your account page
                </a>{" "}
                or email{" "}
                <a href="mailto:info@infohubzim.com" className="font-semibold text-primary-text underline">
                  info@infohubzim.com
                </a>
                . We may need to verify your identity before acting.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
