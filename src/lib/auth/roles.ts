export type AppRole =
  | "student"
  | "parent"
  | "tutor"
  | "champion"
  | "host_individual"
  | "host_institution"
  | "coordinator"
  | "donor"
  | "admin_content"
  | "admin_programme"
  | "admin_tutor_verification"
  | "admin_finance"
  | "super_admin";

export interface RoleMeta {
  id: AppRole;
  label: string;
  summary: string;
  highlights: string[];
}

export const ROLE_DIRECTORY: Record<AppRole, RoleMeta> = {
  student: {
    id: "student",
    label: "Student",
    summary: "Tutoring bookings, attendance, Info Hub Rewards & paid Mentorship LMS.",
    highlights: [
      "Upcoming & completed tutoring lessons",
      "Info Hub Rewards balance & milestones",
      "Restricted Learning Portal (active paid mentorship only)",
    ],
  },
  parent: {
    id: "parent",
    label: "Parent / Guardian",
    summary: "Consent-gated visibility into linked minor accounts.",
    highlights: [
      "Linked student schedules & attendance summaries",
      "Authorised payment records",
      "Private student-mentor messages remain protected",
    ],
  },
  tutor: {
    id: "tutor",
    label: "Info Hub Tutor",
    summary: "0% commission marketplace profile, availability & EcoCash USD payouts.",
    highlights: [
      "Verification status & subjects/curricula",
      "Bookings, attendance & lesson rooms",
      "100% lesson fee earnings & payout settings",
    ],
  },
  champion: {
    id: "champion",
    label: "Opportunity Champion",
    summary: "Teacher volunteer portal for school workshops & confidential referrals.",
    highlights: [
      "Scholarship manuals & workshop kits",
      "School outreach activity reports",
      "Confidential student financial assistance referrals",
    ],
  },
  host_individual: {
    id: "host_individual",
    label: "Individual / Family Host",
    summary: "Strictly free volunteer accommodation hosting.",
    highlights: [
      "Manage spare room capacity & availability",
      "Accept/decline centrally approved placements",
      "Safeguarding & arrival check-in",
    ],
  },
  host_institution: {
    id: "host_institution",
    label: "Church / Institutional Host",
    summary: "Verified guest rooms or mission houses offered free of charge.",
    highlights: [
      "Facility verification & capacity",
      "Authorised placement requests",
      "Named safeguarding personnel",
    ],
  },
  coordinator: {
    id: "coordinator",
    label: "Volunteer Coordinator",
    summary: "Province/town host recruitment & physical site-assessment visits.",
    highlights: [
      "Assigned area host roster",
      "Site assessment checklists",
      "Incident escalation & coverage gap reports",
    ],
  },
  donor: {
    id: "donor",
    label: "Donor / Sponsor",
    summary: "Support verified, anonymised student assistance cases.",
    highlights: [
      "Browse anonymised verified referrals",
      "Record sponsorship commitments",
      "Track impact reports",
    ],
  },
  admin_content: {
    id: "admin_content",
    label: "Content Administrator",
    summary: "Manage Opportunities Hub, events, resources & approved stories.",
    highlights: ["Opportunities CRUD", "Events & brochures", "No access to confidential student records"],
  },
  admin_programme: {
    id: "admin_programme",
    label: "Programme Administrator",
    summary: "Mentorship LMS gating, Host Families matching & Champion oversight.",
    highlights: ["Activate/revoke LMS enrolments", "Approve host matches", "Safeguarding & incident logs"],
  },
  admin_tutor_verification: {
    id: "admin_tutor_verification",
    label: "Tutor Verification Admin",
    summary: "Review tutor qualifications, references & verification status.",
    highlights: ["Approve / reject / return tutor applications", "Monitor ratings & conduct"],
  },
  admin_finance: {
    id: "admin_finance",
    label: "Finance Administrator",
    summary: "Reconcile lesson payments, automated tutor payouts & disputes.",
    highlights: ["EcoCash transaction logs", "Payout eligibility & refunds"],
  },
  super_admin: {
    id: "super_admin",
    label: "Super Administrator",
    summary: "Full platform governance, role assignments & audit logs.",
    highlights: ["Central reporting across all modules", "Role & permission control", "Immutable audit trail"],
  },
};
