export interface TutorListing {
  id: string;
  name: string;
  location: string;
  verified: boolean;
  curricula: ("ZIMSEC" | "Cambridge" | "IB" | "University")[];
  subjects: string[];
  levels: string[];
  formats: ("Individual" | "Group")[];
  hourlyRateUsd: number;
  rating: number;
  completedLessons: number;
  languages: string[];
  bio: string;
  availableSlots: string[];
}

export const TUTORS: TutorListing[] = [
  {
    id: "tutor-farai-n",
    name: "Farai N.",
    location: "Harare, Zimbabwe",
    verified: true,
    curricula: ["ZIMSEC", "Cambridge"],
    subjects: ["Mathematics", "Further Mathematics", "Physics"],
    levels: ["O-Level", "A-Level"],
    formats: ["Individual", "Group"],
    hourlyRateUsd: 12,
    rating: 4.9,
    completedLessons: 148,
    languages: ["English", "Shona"],
    bio: "UZ Engineering graduate with 6 years coaching ZIMSEC & Cambridge A-Level candidates to A/A* grades.",
    availableSlots: [
      "Tue 15:00 CAT",
      "Thu 16:00 CAT",
      "Sat 09:00 CAT",
    ],
  },
  {
    id: "tutor-chido-m",
    name: "Chido M.",
    location: "Bulawayo, Zimbabwe",
    verified: true,
    curricula: ["ZIMSEC", "Cambridge", "IB"],
    subjects: ["Chemistry", "Biology"],
    levels: ["O-Level", "A-Level", "IB DP"],
    formats: ["Individual"],
    hourlyRateUsd: 15,
    rating: 5.0,
    completedLessons: 94,
    languages: ["English", "Ndebele", "Shona"],
    bio: "Biochemistry specialist focused on practical paper mastery, organic mechanisms, and structured past-paper drills.",
    availableSlots: [
      "Mon 16:30 CAT",
      "Wed 15:30 CAT",
      "Sat 11:00 CAT",
    ],
  },
  {
    id: "tutor-kudakwashe-c",
    name: "Kudakwashe C.",
    location: "Mutare, Zimbabwe",
    verified: true,
    curricula: ["ZIMSEC", "University"],
    subjects: ["Accounting", "Economics", "Business Studies"],
    levels: ["O-Level", "A-Level", "Undergraduate"],
    formats: ["Individual", "Group"],
    hourlyRateUsd: 10,
    rating: 4.8,
    completedLessons: 76,
    languages: ["English", "Shona"],
    bio: "Chartered accounting finalist breaking down financial statements, cost accounting, and macroeconomics clearly.",
    availableSlots: [
      "Tue 17:00 CAT",
      "Fri 15:00 CAT",
      "Sun 14:00 CAT",
    ],
  },
  {
    id: "tutor-nyasha-t",
    name: "Nyasha T.",
    location: "Harare, Zimbabwe",
    verified: true,
    curricula: ["Cambridge", "IB", "University"],
    subjects: ["Computer Science", "Python & Algorithms", "Mathematics"],
    levels: ["IGCSE", "A-Level", "Undergraduate"],
    formats: ["Individual"],
    hourlyRateUsd: 18,
    rating: 4.9,
    completedLessons: 112,
    languages: ["English"],
    bio: "Software engineer & MSc CS scholar helping students master pseudocode, Python, and data structures.",
    availableSlots: [
      "Wed 17:30 CAT",
      "Thu 18:00 CAT",
      "Sat 14:00 CAT",
    ],
  },
];
