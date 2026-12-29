export type OpportunityCategory =
  | "Undergraduate scholarships"
  | "Postgraduate scholarships"
  | "University admissions"
  | "Fellowships"
  | "Internships"
  | "Jobs"
  | "Graduate trainee programmes"
  | "Apprenticeships"
  | "Competitions"
  | "Entrepreneurship opportunities"
  | "Training and professional development";

export type FundingType = "Full Funding" | "Partial Funding" | "Tuition Waiver" | "Paid / Stipend" | "Self-Funded / Fee";
export type AssistanceType = "Info Hub Direct Assistance" | "Informational Listing";

export interface Opportunity {
  id: string;
  title: string;
  provider: string;
  country: string;
  category: OpportunityCategory;
  academicLevel: "High School / A-Level" | "Undergraduate" | "Postgraduate" | "Graduate / Early Career" | "Entrepreneur";
  fundingType: FundingType;
  assistanceType: AssistanceType;
  deadline: string;
  lastVerified: string;
  status: "Open" | "Closing Soon" | "Rolling";
  summary: string;
  eligibility: string;
  officialUrl: string;
}

export const OPPORTUNITIES: Opportunity[] = [
  {
    id: "chevening-zw-2027",
    title: "Chevening Scholarships for Zimbabwe",
    provider: "UK Foreign, Commonwealth & Development Office",
    country: "United Kingdom",
    category: "Postgraduate scholarships",
    academicLevel: "Postgraduate",
    fundingType: "Full Funding",
    assistanceType: "Info Hub Direct Assistance",
    deadline: "2027-11-04",
    lastVerified: "2026-12-20",
    status: "Open",
    summary:
      "Fully funded one-year Master's degree in any subject at any UK university, covering tuition, flights, and monthly living stipend.",
    eligibility: "Zimbabwean citizens with an undergraduate degree and at least 2 years of work experience.",
    officialUrl: "https://www.chevening.org/scholarship/zimbabwe/",
  },
  {
    id: "mastercard-uct-2027",
    title: "Mastercard Foundation Scholars Program at UCT",
    provider: "University of Cape Town & Mastercard Foundation",
    country: "South Africa",
    category: "Undergraduate scholarships",
    academicLevel: "Undergraduate",
    fundingType: "Full Funding",
    assistanceType: "Info Hub Direct Assistance",
    deadline: "2027-07-31",
    lastVerified: "2026-12-18",
    status: "Open",
    summary:
      "Comprehensive scholarship for academically talented young Africans facing financial barriers, including mentorship and leadership development.",
    eligibility: "African citizens applying for first-time undergraduate or postgraduate study at UCT.",
    officialUrl: "https://uct.ac.za/students/fees-funding/scholarships",
  },
  {
    id: "daad-epos-2027",
    title: "DAAD Development-Related Postgraduate Courses (EPOS)",
    provider: "German Academic Exchange Service (DAAD)",
    country: "Germany",
    category: "Postgraduate scholarships",
    academicLevel: "Postgraduate",
    fundingType: "Full Funding",
    assistanceType: "Info Hub Direct Assistance",
    deadline: "2027-08-31",
    lastVerified: "2026-12-15",
    status: "Open",
    summary:
      "Monthly stipend, travel allowance, and health insurance for Master's and PhD programmes in sustainable development, engineering, and public health.",
    eligibility: "Graduates from developing countries with at least 2 years of professional experience.",
    officialUrl: "https://www.daad.de/en/",
  },
  {
    id: "usap-zim-2027",
    title: "EducationUSA / US University Need-Based Aid Pathway",
    provider: "US Universities (Common App)",
    country: "United States",
    category: "University admissions",
    academicLevel: "High School / A-Level",
    fundingType: "Full Funding",
    assistanceType: "Info Hub Direct Assistance",
    deadline: "2027-01-15",
    lastVerified: "2026-12-22",
    status: "Closing Soon",
    summary:
      "Guidance on applying to US liberal arts and research universities offering 100% demonstrated financial need packages for international students.",
    eligibility: "Strong ZIMSEC A-Level or Cambridge A-Level results with demonstrated leadership.",
    officialUrl: "https://educationusa.state.gov/",
  },
  {
    id: "mandela-washington-2027",
    title: "Mandela Washington Fellowship for Young African Leaders",
    provider: "U.S. Department of State",
    country: "United States",
    category: "Fellowships",
    academicLevel: "Graduate / Early Career",
    fundingType: "Full Funding",
    assistanceType: "Informational Listing",
    deadline: "2027-09-10",
    lastVerified: "2026-12-10",
    status: "Open",
    summary:
      "Six-week academic and leadership institute in the United States across Business, Civic Engagement, or Public Management tracks.",
    eligibility: "Young leaders aged 25–35 who are residents and citizens of Sub-Saharan Africa.",
    officialUrl: "https://www.mandelawashingtonfellowship.org/",
  },
  {
    id: "anzisha-prize-2027",
    title: "Anzisha Prize for Very Young African Entrepreneurs",
    provider: "African Leadership Academy & Mastercard Foundation",
    country: "Pan-African",
    category: "Entrepreneurship opportunities",
    academicLevel: "Entrepreneur",
    fundingType: "Paid / Stipend",
    assistanceType: "Informational Listing",
    deadline: "2027-03-31",
    lastVerified: "2026-12-19",
    status: "Open",
    summary:
      "Fellowship, venture support, and cash prizes for young African founders aged 15–22 running impactful businesses or social enterprises.",
    eligibility: "Founders aged 15–22 based in an African country with an operating venture.",
    officialUrl: "https://anzishaprize.org/",
  },
  {
    id: "zim-tech-grad-2027",
    title: "Harare FinTech & Software Engineering Graduate Trainee",
    provider: "Regional Digital Payments Partner",
    country: "Zimbabwe",
    category: "Graduate trainee programmes",
    academicLevel: "Graduate / Early Career",
    fundingType: "Paid / Stipend",
    assistanceType: "Informational Listing",
    deadline: "2027-02-28",
    lastVerified: "2026-12-21",
    status: "Open",
    summary:
      "12-month rotational graduate programme covering backend engineering, QA, and product analytics in Harare.",
    eligibility: "Recent Computer Science, Engineering, or Mathematics graduates (2025–2026).",
    officialUrl: "https://infohubzim.com/opportunities",
  },
  {
    id: "poland-nawa-2027",
    title: "Poland NAWA Banach & English-Taught University Intakes",
    provider: "Polish National Agency for Academic Exchange",
    country: "Poland",
    category: "University admissions",
    academicLevel: "Undergraduate",
    fundingType: "Tuition Waiver",
    assistanceType: "Info Hub Direct Assistance",
    deadline: "2027-05-15",
    lastVerified: "2026-12-14",
    status: "Rolling",
    summary:
      "Affordable European degree pathways in Medicine, Engineering, IT, and Business taught in English with Info Hub admissions & visa support.",
    eligibility: "ZIMSEC / Cambridge A-Level or equivalent secondary school qualification.",
    officialUrl: "https://nawa.gov.pl/en/",
  },
  {
    id: "african-apprenticeship-2027",
    title: "Renewable Energy & Solar Technician Apprenticeship",
    provider: "Southern Africa Clean Energy Guild",
    country: "Zimbabwe",
    category: "Apprenticeships",
    academicLevel: "High School / A-Level",
    fundingType: "Paid / Stipend",
    assistanceType: "Informational Listing",
    deadline: "2027-04-10",
    lastVerified: "2026-12-12",
    status: "Open",
    summary:
      "Hands-on solar PV installation, battery sizing, and off-grid maintenance apprenticeship across Harare, Bulawayo, and Mutare.",
    eligibility: "O-Level or A-Level graduates with passes in Mathematics and Physical Science.",
    officialUrl: "https://infohubzim.com/opportunities",
  },
];
