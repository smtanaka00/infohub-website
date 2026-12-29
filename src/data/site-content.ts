export interface ServiceItem {
  id: string;
  code: string;
  title: string;
  audience: string;
  summary: string;
  deliverables: string[];
}

export const SERVICES: ServiceItem[] = [
  {
    id: "admissions",
    code: "01",
    title: "Education & University Admissions",
    audience: "O-Level, A-Level & Postgraduate Applicants",
    summary:
      "End-to-end university selection, application platform guidance, personal statement reviews, and international study destination planning.",
    deliverables: [
      "University selection & shortlisting across UK, USA, Canada, Europe & Africa",
      "Undergraduate & postgraduate application reviews",
      "Personal statements & motivation letter coaching",
      "International visa & pre-departure readiness",
    ],
  },
  {
    id: "scholarships",
    code: "02",
    title: "Scholarships & Funding Consultancy",
    audience: "High-Potential Students & Graduates",
    summary:
      "Targeted scholarship matching, eligibility checks, essay refinement, and mock interviews so strong candidates never miss funding.",
    deliverables: [
      "Scholarship identification & eligibility assessment",
      "Application documentation & referee guidance",
      "Scholarship essay & interview preparation",
      "Alternative funding & tuition-waiver pathways",
    ],
  },
  {
    id: "career",
    code: "03",
    title: "Career Development & Employability",
    audience: "University Students & Recent Graduates",
    summary:
      "Practical employability coaching, modern CV/LinkedIn positioning, and graduate readiness.",
    deliverables: [
      "ATS-ready CV & professional profile development",
      "Structured interview preparation",
      "Graduate trainee & fellowship readiness",
      "Networking & personal branding workshops",
    ],
  },
  {
    id: "mentorship",
    code: "04",
    title: "Mentorship & Personal Development",
    audience: "Form 3–6 Students, Gap Year & Graduates",
    summary:
      "Cohort-based mentorship combining academic planning, leadership, and our dedicated paid-mentorship Learning Portal.",
    deliverables: [
      "Raising Achievers & Pre-University Coaching",
      "Gap Year to Greatness & Opportunity Readiness",
      "Structured modules, assignments & mentor feedback",
      "Completion certificates & milestone rewards",
    ],
  },
  {
    id: "entrepreneurship",
    code: "05",
    title: "Entrepreneurship & Business Development",
    audience: "Aspiring & Existing Young Founders",
    summary:
      "Turning ideas into sustainable ventures through business planning, market research, and founder clinics.",
    deliverables: [
      "Business planning & financial basics",
      "Market research & customer validation",
      "Business management guidance",
      "Entrepreneurial funding & competition prep",
    ],
  },
];

export interface BrochureItem {
  title: string;
  description: string;
  href: string;
  sizeLabel: string;
  tag: string;
}

export const BROCHURES: BrochureItem[] = [
  {
    title: "Info Hub Official Brochure",
    description: "Complete overview of our consultancy, tutoring, and mentorship ecosystem.",
    href: "/brochures/Info%20Hub%20Brochure.pdf",
    sizeLabel: "13 MB PDF",
    tag: "Overview",
  },
  {
    title: "Info Hub Profile",
    description: "Lightweight organisational profile ideal for schools, partners, and mobile download.",
    href: "/brochures/Info%20Hub%20Profile.pdf",
    sizeLabel: "3.0 MB PDF",
    tag: "Low-Bandwidth",
  },
  {
    title: "Info Hub Mentorship Booklet",
    description: "Curriculum, cohort structure, and outcomes for secondary and pre-university mentees.",
    href: "/brochures/Info%20Hub%20Mentorship%20Booklet.pdf",
    sizeLabel: "19 MB PDF",
    tag: "Mentorship",
  },
  {
    title: "Masters Mentorship Booklet",
    description: "Postgraduate admissions, Chevening/DAAD prep, and research proposal guidance.",
    href: "/brochures/Info%20Hub%20Masters%20Mentorship%20Booklet.pdf",
    sizeLabel: "4.1 MB PDF",
    tag: "Postgraduate",
  },
  {
    title: "Info Hub Ladies Events",
    description: "Highlights and programmes empowering young women in STEM, leadership, and business.",
    href: "/brochures/Info%20Hub%20Ladies%20Events.pdf",
    sizeLabel: "5.3 MB PDF",
    tag: "Community",
  },
];

export interface EventItem {
  id: string;
  title: string;
  category: string;
  date: string;
  /** ISO 8601 start time for Event structured data. */
  startDate: string;
  format: "Online" | "Harare (In-Person)" | "Hybrid";
  attendanceMode: "online" | "offline" | "mixed";
  locationName: string;
  fee: string;
  summary: string;
}

export const UPCOMING_EVENTS: EventItem[] = [
  {
    id: "zimsec-study-clinic",
    title: "ZIMSEC & Cambridge Exam Strategy Clinic",
    category: "Academic Workshop",
    date: "2027-01-23 · 10:00 CAT",
    startDate: "2027-01-23T10:00:00+02:00",
    format: "Online",
    attendanceMode: "online",
    locationName: "Online",
    fee: "Free",
    summary:
      "Practical past-paper techniques, time management, and subject-specific Q&A with verified Info Hub tutors.",
  },
  {
    id: "scholarship-essay-lab",
    title: "Winning Scholarship Essays & Personal Statements",
    category: "Scholarship Info Session",
    date: "2027-02-06 · 14:00 CAT",
    startDate: "2027-02-06T14:00:00+02:00",
    format: "Hybrid",
    attendanceMode: "mixed",
    locationName: "Harare, Zimbabwe",
    fee: "Free for Registered Students",
    summary:
      "Live breakdown of real scholarship prompts, common mistakes, and how to structure authentic Zimbabwean impact stories.",
  },
  {
    id: "champions-onboarding",
    title: "Opportunity Champions Teacher Orientation",
    category: "Educator Training",
    date: "2027-02-20 · 09:30 CAT",
    startDate: "2027-02-20T09:30:00+02:00",
    format: "Online",
    attendanceMode: "online",
    locationName: "Online",
    fee: "Free (Volunteer Teachers)",
    summary:
      "Training for secondary school teachers on running school-based career sessions and submitting confidential student referrals.",
  },
];

export interface StoryItem {
  id: string;
  type: "Success Story" | "Testimonial";
  name: string;
  programme: string;
  outcome: string;
  quote: string;
  verified: boolean;
}

export const STORIES: StoryItem[] = [
  {
    id: "story-tinashe",
    type: "Success Story",
    name: "Tinashe M. — Harare",
    programme: "Postgraduate Scholarship Consultancy",
    outcome: "Admitted to MSc Data Science (UK) with Full Scholarship",
    quote:
      "Info Hub helped me turn scattered work experience into a coherent leadership narrative and prepared me through three mock interviews.",
    verified: true,
  },
  {
    id: "story-rudo",
    type: "Success Story",
    name: "Rudo C. — Mutare",
    programme: "Info Hub Tutor & Pre-University Coaching",
    outcome: "14 A-Level Points (ZIMSEC) · Computer Science Offer",
    quote:
      "Having a verified Maths tutor who understood the ZIMSEC syllabus—plus low-data revision notes—changed my confidence completely.",
    verified: true,
  },
  {
    id: "test-parent",
    type: "Testimonial",
    name: "Mrs. Chikwanda — Bulawayo",
    programme: "Parent & Guardian Support",
    outcome: "Verified Parent Feedback",
    quote:
      "We finally had one trusted place to check university deadlines, compare genuine opportunities, and track our daughter's tutoring schedule.",
    verified: true,
  },
];
