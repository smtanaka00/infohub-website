import { LegalPage } from "@/components/legal/LegalPage";
import { PageJsonLd } from "@/components/seo/PageJsonLd";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Safeguarding Policy",
  description:
    "Info Hub Zimbabwe safeguarding commitments for minors, host families, tutors, mentors and confidential referrals.",
  path: "/safeguarding",
});

export default function SafeguardingPage() {
  return (
    <>
      <PageJsonLd
        name="Safeguarding Policy"
        description="Info Hub Zimbabwe safeguarding commitments for minors, host families, tutors, mentors and confidential referrals."
        path="/safeguarding"
        type="WebPage"
      />
      <LegalPage
        badge="Safeguarding"
        title="Safeguarding Policy"
        intro="Info Hub Zimbabwe works with students, many of them minors. Safeguarding is a condition of participation for tutors, mentors, champions, hosts and coordinators."
        updated="29 December 2026"
        sections={[
          {
            heading: "Our commitment",
            body: (
              <p>
                We act in the best interests of students, listen to concerns,
                and take prompt action when a learner may be at risk. Safeguarding
                takes priority over convenience, recruitment or funding.
              </p>
            ),
          },
          {
            heading: "Tutors and mentors",
            body: (
              <p>
                Tutors are verified before appearing in the marketplace. Lessons
                run in booking-linked classrooms. Private student-mentor
                messages are not automatically visible to parents, but
                safeguarding concerns are escalated to Info Hub.
              </p>
            ),
          },
          {
            heading: "Host Families",
            body: (
              <p>
                Hosts and coordinators require identity, reference and physical
                property assessment. Private addresses are never published.
                Under-18 placements require written guardian consent and
                verified guardian ID. Unaccompanied minors are never placed in
                unapproved private homes.
              </p>
            ),
          },
          {
            heading: "Opportunity Champions",
            body: (
              <p>
                Champions must obtain student or guardian consent before
                submitting a confidential referral. Referral details are
                restricted to the submitting champion and authorised programme
                staff. Donors receive anonymised cases only.
              </p>
            ),
          },
          {
            heading: "Reporting a concern",
            body: (
              <p>
                Report any safeguarding concern immediately to{" "}
                <a href="mailto:info@infohubzim.org" className="font-semibold text-primary-text underline">
                  info@infohubzim.org
                </a>
                . Include the people involved, what happened, and any immediate
                risk. If someone is in immediate danger, contact the relevant
                Zimbabwean emergency service first.
              </p>
            ),
          },
          {
            heading: "Confidentiality and records",
            body: (
              <p>
                Safeguarding reports are handled on a need-to-know basis and
                recorded securely. We cooperate with statutory authorities where
                required and review incidents to improve practice.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
