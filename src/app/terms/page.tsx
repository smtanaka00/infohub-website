import { LegalPage } from "@/components/legal/LegalPage";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Terms of Use",
  description:
    "The terms that apply to Info Hub Zimbabwe accounts, tutoring bookings, mentorship, referrals, host families and donor commitments.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <PageJsonLd
        name="Terms of Use"
        description="The terms that apply to Info Hub Zimbabwe accounts, tutoring bookings, mentorship, referrals, host families and donor commitments."
        path="/terms"
        type="WebPage"
      />
      <LegalPage
        badge="Terms"
        title="Terms of Use"
        intro="These terms govern use of the Info Hub Zimbabwe platform. By creating an account or using a service, you agree to them."
        updated="29 December 2026"
        sections={[
          {
            heading: "The service",
            body: (
              <p>
                Info Hub Zimbabwe provides an opportunities hub, university
                directory, tutoring marketplace, mentorship learning portal,
                Opportunity Champions referrals, Host Families matching and
                donor case matching. Some services are free; paid mentorship is
                activated only after Info Hub verifies payment.
              </p>
            ),
          },
          {
            heading: "Accounts and roles",
            body: (
              <p>
                You must provide accurate information and keep your password
                secure. Self-service roles such as tutor, champion, host and
                coordinator are reviewed before activation. Administrator and
                donor roles are granted only by Info Hub. You are responsible
                for activity under your account.
              </p>
            ),
          },
          {
            heading: "Tutoring",
            body: (
              <p>
                Info Hub charges 0% commission on tutoring. The agreed lesson
                fee belongs to the tutor; any third-party payment fees are
                disclosed separately. During the pilot, bookings may be
                confirmed without an online charge. Tutors must deliver lessons
                professionally and respect safeguarding rules.
              </p>
            ),
          },
          {
            heading: "Mentorship and learning",
            body: (
              <p>
                The learning portal is restricted to students with an active,
                payment-verified enrolment. Submissions are versioned and may be
                reviewed by mentors. Do not upload unlawful, harmful or
                third-party confidential material.
              </p>
            ),
          },
          {
            heading: "Referrals, donors and host families",
            body: (
              <p>
                Champion referrals are confidential and do not guarantee
                funding. Donor cases are anonymised; donors must not attempt to
                re-identify students. Host Families is strictly voluntary and
                free: no rent, fees or commissions are permitted. All hosts and
                coordinators require central verification and safeguarding
                review.
              </p>
            ),
          },
          {
            heading: "Acceptable use",
            body: (
              <p>
                Do not misuse the platform, attempt to access another
                person&apos;s records, scrape personal data, impersonate another
                user, or interfere with security controls. We may suspend
                accounts that breach these terms or create a safeguarding risk.
              </p>
            ),
          },
          {
            heading: "Disclaimers and liability",
            body: (
              <p>
                Opportunity and university information is provided for guidance
                and should be verified on the official source. Info Hub does not
                guarantee admission, funding, tutor availability or host
                placement. To the extent permitted by Zimbabwean law, Info Hub
                is not liable for indirect losses arising from reliance on
                third-party information or services.
              </p>
            ),
          },
          {
            heading: "Changes and contact",
            body: (
              <p>
                We may update these terms and will publish the new date on this
                page. Questions can be sent to{" "}
                <a href="mailto:info@infohubzim.org" className="font-semibold text-primary-text underline">
                  info@infohubzim.org
                </a>
                . These terms are governed by the laws of Zimbabwe.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
