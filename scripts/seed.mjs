#!/usr/bin/env node
/**
 * Info Hub Zimbabwe — staging/local seed.
 *
 * Creates real auth-backed tutors and demo accounts so every portal has data:
 *   tutor.farai@infohubzim.test      (and 3 more tutors)
 *   demo.student@infohubzim.test
 *   demo.parent@infohubzim.test
 *   demo.champion@infohubzim.test
 *   demo.host@infohubzim.test
 *   demo.donor@infohubzim.test
 * Password for all demo accounts: InfoHubDemo!2026
 *
 * Safe to run repeatedly (upserts). Refuses to run against a non-local
 * Supabase URL unless SEED_ALLOW_REMOTE=1 is set.
 *
 * Usage:
 *   node scripts/seed.mjs
 *   SEED_ALLOW_REMOTE=1 node scripts/seed.mjs
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const DEMO_PASSWORD = "InfoHubDemo!2026";

// ── Environment ─────────────────────────────────────────────────────────────
function loadEnvLocal() {
  if (!existsSync(".env.local")) return;
  for (const raw of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvLocal();

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
const isLocal = /(^|\/\/)(127\.0\.0\.1|localhost)(:|\/|$)/.test(SUPABASE_URL);

function resolveServiceKey() {
  let key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    "";
  if (key) return key;
  if (!isLocal) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for a remote Supabase project."
    );
  }
  try {
    const raw = execFileSync("npx", ["supabase", "status"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return JSON.parse(raw).SERVICE_ROLE_KEY;
  } catch {
    throw new Error(
      "Could not read the local service role key. Start Supabase with `npx supabase start` or set SUPABASE_SERVICE_ROLE_KEY."
    );
  }
}

const SERVICE_KEY = resolveServiceKey();

if (!isLocal && process.env.SEED_ALLOW_REMOTE !== "1") {
  console.error(
    `Refusing to seed non-local Supabase (${SUPABASE_URL}). Set SEED_ALLOW_REMOTE=1 to override.`
  );
  process.exit(1);
}

// ── HTTP helpers ────────────────────────────────────────────────────────────
async function request(path, { method = "GET", body, headers = {} } = {}) {
  const res = await fetch(`${SUPABASE_URL}${path}`, {
    method,
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = text;
  }
  if (!res.ok) {
    throw new Error(
      `${method} ${path} -> ${res.status}: ${typeof json === "string" ? json : JSON.stringify(json)}`
    );
  }
  return json;
}

const rest = (path) => `/rest/v1/${path}`;

async function select(table, query = "") {
  return request(rest(`${table}?select=*${query}`));
}

async function upsert(table, rows, onConflict) {
  const query = onConflict ? `?on_conflict=${onConflict}` : "";
  return request(rest(`${table}${query}`), {
    method: "POST",
    body: rows,
    headers: {
      Prefer: "resolution=merge-duplicates,return=representation",
    },
  });
}

async function remove(table, filter) {
  await request(rest(`${table}?${filter}`), { method: "DELETE" });
}

async function findUserByEmail(email) {
  let page = 1;
  for (;;) {
    const data = await request(
      `/auth/v1/admin/users?page=${page}&per_page=1000`
    );
    const users = data?.users ?? [];
    const found = users.find(
      (u) => (u.email ?? "").toLowerCase() === email.toLowerCase()
    );
    if (found) return found;
    if (users.length < 1000) return null;
    page += 1;
  }
}

async function findOrCreateUser({ email, fullName, requestedRole }) {
  const existing = await findUserByEmail(email);
  if (existing) return existing.id;
  const created = await request("/auth/v1/admin/users", {
    method: "POST",
    body: {
      email,
      password: DEMO_PASSWORD,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        requested_role: requestedRole,
      },
    },
  });
  return created.id;
}

// ── Seed data ───────────────────────────────────────────────────────────────
const TUTORS = [
  {
    slug: "tutor-farai-n",
    email: "tutor.farai@infohubzim.test",
    name: "Farai N.",
    city: "Harare",
    province: "Harare",
    curricula: ["ZIMSEC", "Cambridge"],
    subjects: ["Mathematics", "Further Mathematics", "Physics"],
    levels: ["O-Level", "A-Level"],
    rate: 12,
    bio: "UZ Engineering graduate with 6 years coaching ZIMSEC & Cambridge A-Level candidates to A/A* grades.",
    availability: [
      [2, "15:00", "16:00"],
      [4, "16:00", "17:00"],
      [6, "09:00", "10:00"],
    ],
  },
  {
    slug: "tutor-chido-m",
    email: "tutor.chido@infohubzim.test",
    name: "Chido M.",
    city: "Bulawayo",
    province: "Bulawayo",
    curricula: ["ZIMSEC", "Cambridge", "IB"],
    subjects: ["Chemistry", "Biology"],
    levels: ["O-Level", "A-Level", "IB DP"],
    rate: 15,
    bio: "Biochemistry specialist focused on practical paper mastery, organic mechanisms, and structured past-paper drills.",
    availability: [
      [1, "16:30", "17:30"],
      [3, "15:30", "16:30"],
      [6, "11:00", "12:00"],
    ],
  },
  {
    slug: "tutor-kudakwashe-c",
    email: "tutor.kudakwashe@infohubzim.test",
    name: "Kudakwashe C.",
    city: "Mutare",
    province: "Manicaland",
    curricula: ["ZIMSEC", "University"],
    subjects: ["Accounting", "Economics", "Business Studies"],
    levels: ["O-Level", "A-Level", "Undergraduate"],
    rate: 10,
    bio: "Chartered accounting finalist breaking down financial statements, cost accounting, and macroeconomics clearly.",
    availability: [
      [2, "17:00", "18:00"],
      [5, "15:00", "16:00"],
      [0, "14:00", "15:00"],
    ],
  },
  {
    slug: "tutor-nyasha-t",
    email: "tutor.nyasha@infohubzim.test",
    name: "Nyasha T.",
    city: "Harare",
    province: "Harare",
    curricula: ["Cambridge", "IB", "University"],
    subjects: ["Computer Science", "Python & Algorithms", "Mathematics"],
    levels: ["IGCSE", "A-Level", "Undergraduate"],
    rate: 18,
    bio: "Software engineer & MSc CS scholar helping students master pseudocode, Python, and data structures.",
    availability: [
      [3, "17:30", "18:30"],
      [4, "18:00", "19:00"],
      [6, "14:00", "15:00"],
    ],
  },
];

const DEMO = {
  student: {
    email: "demo.student@infohubzim.test",
    name: "Tendai Demo Student",
    role: "student",
    city: "Harare",
    province: "Harare",
  },
  parent: {
    email: "demo.parent@infohubzim.test",
    name: "Mrs. Demo Parent",
    role: "parent",
    city: "Harare",
    province: "Harare",
  },
  champion: {
    email: "demo.champion@infohubzim.test",
    name: "Mr. Demo Champion",
    role: "champion",
    city: "Mutare",
    province: "Manicaland",
  },
  host: {
    email: "demo.host@infohubzim.test",
    name: "Demo Host Family",
    role: "host_individual",
    city: "Harare",
    province: "Harare",
  },
  donor: {
    email: "demo.donor@infohubzim.test",
    name: "Demo Donor Foundation",
    role: "donor",
    city: "Harare",
    province: "Harare",
  },
  admin: {
    email: "demo.admin@infohubzim.test",
    name: "Demo Administrator",
    role: "super_admin",
    city: "Harare",
    province: "Harare",
  },
  student2: {
    email: "demo.student2@infohubzim.test",
    name: "Rudo Demo Student",
    role: "student",
    city: "Bulawayo",
    province: "Bulawayo",
  },
  pendingTutor: {
    email: "demo.pendingtutor@infohubzim.test",
    name: "Pending Tutor",
    role: "tutor",
    status: "pending",
    city: "Harare",
    province: "Harare",
  },
  pendingHost: {
    email: "demo.pendinghost@infohubzim.test",
    name: "Pending Host Family",
    role: "host_individual",
    status: "pending",
    city: "Harare",
    province: "Harare",
  },
  pendingDonor: {
    email: "demo.pendingdonor@infohubzim.test",
    name: "Pending Donor Trust",
    role: "donor",
    status: "pending",
    city: "Harare",
    province: "Harare",
  },
};

const log = (message) => console.log(`  ✓ ${message}`);

// ── Main ────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`Seeding ${SUPABASE_URL}`);

  // 1. Tutors
  const tutorIds = {};
  for (const tutor of TUTORS) {
    const userId = await findOrCreateUser({
      email: tutor.email,
      fullName: tutor.name,
      requestedRole: "tutor",
    });

    await upsert(
      "profiles",
      [
        {
          id: userId,
          full_name: tutor.name,
          email: tutor.email,
          country: "Zimbabwe",
          province: tutor.province,
          city_town: tutor.city,
        },
      ],
      "id"
    );

    await upsert(
      "user_roles",
      [{ user_id: userId, role: "tutor", status: "active" }],
      "user_id,role"
    );

    const [profile] = await upsert(
      "tutor_profiles",
      [
        {
          user_id: userId,
          slug: tutor.slug,
          verification_status: "verified",
          curricula: tutor.curricula,
          subjects: tutor.subjects,
          academic_levels: tutor.levels,
          hourly_rate_usd: tutor.rate,
          bio: tutor.bio,
          qualifications_summary:
            "Verified qualifications and references reviewed by Info Hub.",
          is_accepting_bookings: true,
          timezone: "Africa/Harare",
        },
      ],
      "user_id"
    );

    await remove("tutor_availability", `tutor_id=eq.${profile.id}`);
    await request(rest("tutor_availability"), {
      method: "POST",
      body: tutor.availability.map(([day, start, end]) => ({
        tutor_id: profile.id,
        day_of_week: day,
        start_time: start,
        end_time: end,
        is_active: true,
      })),
    });

    tutorIds[tutor.slug] = profile.id;
    log(`tutor ${tutor.name} (${tutor.slug})`);
  }

  // 2. Demo accounts
  const demoIds = {};
  for (const [key, demo] of Object.entries(DEMO)) {
    const userId = await findOrCreateUser({
      email: demo.email,
      fullName: demo.name,
      requestedRole: demo.role,
    });
    demoIds[key] = userId;

    await upsert(
      "profiles",
      [
        {
          id: userId,
          full_name: demo.name,
          email: demo.email,
          country: "Zimbabwe",
          province: demo.province,
          city_town: demo.city,
        },
      ],
      "id"
    );

    await upsert(
      "user_roles",
      [{ user_id: userId, role: demo.role, status: demo.status ?? "active" }],
      "user_id,role"
    );
    log(`demo ${key} ${demo.email}`);
  }

  // 2b. Pending review items for the admin console
  const [pendingTutorProfile] = await upsert(
    "tutor_profiles",
    [
      {
        user_id: demoIds.pendingTutor,
        slug: "tutor-pending-demo",
        verification_status: "pending",
        curricula: ["ZIMSEC"],
        subjects: ["Mathematics"],
        academic_levels: ["O-Level"],
        hourly_rate_usd: 12,
        bio: "Demo tutor awaiting verification.",
        is_accepting_bookings: true,
      },
    ],
    "user_id"
  );
  await remove("tutor_availability", `tutor_id=eq.${pendingTutorProfile.id}`);
  await request(rest("tutor_availability"), {
    method: "POST",
    body: [
      {
        tutor_id: pendingTutorProfile.id,
        day_of_week: 2,
        start_time: "15:00",
        end_time: "16:00",
        is_active: true,
      },
    ],
  });
  await upsert(
    "host_profiles",
    [
      {
        user_id: demoIds.pendingHost,
        host_category: "individual_family",
        province: "Harare",
        city_town: "Harare",
        private_address: "5 Pending Close, Harare",
        accommodation_type: "Spare bedroom",
        capacity: 1,
        fee_usd: 0,
        safeguarding_signed: true,
        verification_status: "pending",
      },
    ],
    "user_id"
  );
  await upsert(
    "donor_profiles",
    [
      {
        user_id: demoIds.pendingDonor,
        organisation_or_name: "Pending Donor Trust",
        preferred_categories: [],
        annual_capacity_usd: 1000,
        is_verified: false,
      },
    ],
    "user_id"
  );
  log("pending tutor, host and donor review items");

  // 3. Role-specific profiles
  await upsert(
    "champion_profiles",
    [
      {
        user_id: demoIds.champion,
        province: "Manicaland",
        district: "Mutare",
        school_name: "Mutare High School",
        school_classification: "Public Secondary",
        position_title: "Teacher",
        safeguarding_signed: true,
        status: "approved",
      },
    ],
    "user_id"
  );

  await upsert(
    "host_profiles",
    [
      {
        user_id: demoIds.host,
        host_category: "individual_family",
        province: "Harare",
        city_town: "Harare",
        private_address: "12 Demo Close, Harare",
        accommodation_type: "Spare bedroom",
        capacity: 2,
        fee_usd: 0,
        safeguarding_signed: true,
        verification_status: "approved",
        verified_at: new Date().toISOString(),
      },
    ],
    "user_id"
  );

  await upsert(
    "donor_profiles",
    [
      {
        user_id: demoIds.donor,
        organisation_or_name: "Demo Foundation",
        preferred_categories: ["Examination fees", "Application fees"],
        annual_capacity_usd: 5000,
        is_verified: true,
      },
    ],
    "user_id"
  );

  await upsert(
    "parent_student_links",
    [
      {
        parent_id: demoIds.parent,
        student_id: demoIds.student,
        relationship: "Mother",
        consent_verified: true,
        can_view_bookings: true,
        can_view_progress: true,
      },
    ],
    "parent_id,student_id"
  );
  await upsert(
    "parent_link_requests",
    [
      {
        parent_id: demoIds.parent,
        student_email: DEMO.student2.email,
        relationship: "Mother",
        status: "pending",
      },
    ],
    "parent_id,student_email"
  );
  log("parent → student link + pending link request");

  // 4. Paid LMS enrolment
  const programmes = await select(
    "mentorship_programmes",
    "&slug=eq.pre-university-coaching-2027"
  );
  const programme = programmes[0];
  if (programme) {
    await upsert(
      "mentorship_enrollments",
      [
        {
          programme_id: programme.id,
          student_id: demoIds.student,
          payment_verified: true,
          status: "active",
        },
      ],
      "programme_id,student_id"
    );
    log("active paid LMS enrolment");
  }

  // 5. Champion referrals and activity report
  const championRows = await select(
    "champion_profiles",
    `&user_id=eq.${demoIds.champion}`
  );
  const champion = championRows[0];
  const referrals = [
    {
      code: "CASE-ZW-104",
      level: "A-Level Candidate",
      category: "Examination fees",
      amount: 110,
      summary:
        "Top-performing STEM student requiring ZIMSEC A-Level examination fee assistance; verified by Opportunity Champion.",
    },
    {
      code: "CASE-ZW-109",
      level: "University Applicant",
      category: "Application fees",
      amount: 65,
      summary:
        "First-generation applicant shortlisted for regional scholarship needing official transcript certification & portal fee.",
    },
    {
      code: "CASE-ZW-115",
      level: "O-Level Candidate",
      category: "Internet and connectivity",
      amount: 35,
      summary:
        "Monthly data bundle support for verified Info Hub Tutor Maths & Physics exam preparation.",
    },
    {
      code: "CASE-ZW-120",
      level: "O-Level Candidate",
      category: "Learning materials",
      amount: 48,
      summary:
        "Pending review demo case for admin verification and donor matching.",
      status: "submitted",
    },
  ];

  for (const referral of referrals) {
    await upsert(
      "student_referrals",
      [
        {
          champion_id: champion.id,
          student_reference_code: referral.code,
          school_name: "Mutare High School",
          academic_level: referral.level,
          assistance_category: referral.category,
          estimated_amount_usd: referral.amount,
          need_summary: referral.summary,
          consent_obtained: true,
          verification_status: referral.status ?? "verified",
        },
      ],
      "student_reference_code"
    );
  }
  log(`${referrals.length} referral cases (3 verified, 1 pending review)`);

  await remove(
    "champion_activity_reports",
    `champion_id=eq.${champion.id}&activity_title=eq.Scholarship%20Awareness%20Clinic`
  );
  await request(rest("champion_activity_reports"), {
    method: "POST",
    body: [
      {
        champion_id: champion.id,
        school_name: "Mutare High School",
        activity_title: "Scholarship Awareness Clinic",
        activity_date: "2026-12-15",
        students_reached: 42,
        academic_levels: ["A-Level", "O-Level"],
        topics: "Scholarship deadlines, personal statements, financial aid",
      },
    ],
  });
  log("champion activity report");

  // 6. Accommodation request
  await remove(
    "accommodation_requests",
    `student_id=eq.${demoIds.student}&purpose=eq.Passport%20application%20%2F%20collection`
  );
  await request(rest("accommodation_requests"), {
    method: "POST",
    body: [
      {
        student_id: demoIds.student,
        destination_province: "Harare",
        destination_city: "Harare",
        purpose: "Passport application / collection",
        arrival_date: "2027-01-20",
        departure_date: "2027-01-21",
        is_minor_applicant: false,
        guardian_consent_verified: false,
        status: "approved_for_matching",
      },
    ],
  });
  log("student accommodation request");

  // 7. Bookings, attendance, rewards and a review
  const faraiId = tutorIds["tutor-farai-n"];
  const chidoId = tutorIds["tutor-chido-m"];

  const [completedBooking] = await upsert(
    "lesson_bookings",
    [
      {
        student_id: demoIds.student,
        tutor_id: faraiId,
        subject: "Mathematics",
        curriculum: "ZIMSEC",
        lesson_format: "individual",
        scheduled_start: "2026-12-10T15:00:00+02:00",
        scheduled_end: "2026-12-10T16:00:00+02:00",
        agreed_fee_usd: 12,
        platform_commission_usd: 0,
        status: "completed",
        room_token: "demo-room-completed-0001",
        slot_label: "Tue 15:00 CAT",
        timezone: "Africa/Harare",
      },
    ],
    "room_token"
  );

  await upsert(
    "lesson_bookings",
    [
      {
        student_id: demoIds.student,
        tutor_id: chidoId,
        subject: "Chemistry",
        curriculum: "ZIMSEC",
        lesson_format: "individual",
        scheduled_start: "2027-01-12T16:30:00+02:00",
        scheduled_end: "2027-01-12T17:30:00+02:00",
        agreed_fee_usd: 15,
        platform_commission_usd: 0,
        status: "confirmed",
        room_token: "demo-room-upcoming-0001",
        slot_label: "Mon 16:30 CAT",
        timezone: "Africa/Harare",
      },
    ],
    "room_token"
  );
  log("completed + upcoming demo bookings");

  await upsert(
    "lesson_attendance",
    [
      {
        booking_id: completedBooking.id,
        student_joined_at: "2026-12-10T15:00:00+02:00",
        tutor_joined_at: "2026-12-10T15:01:00+02:00",
        actual_departure_at: "2026-12-10T16:00:00+02:00",
        duration_minutes: 60,
        attendance_status: "present",
        completion_confirmed: true,
      },
    ],
    "booking_id"
  );

  await upsert(
    "reward_transactions",
    [
      {
        student_id: demoIds.student,
        activity_type: "completed_tutoring_lesson",
        reference_id: completedBooking.id,
        points_delta: 10,
      },
    ],
    "student_id,activity_type,reference_id"
  );

  await upsert(
    "tutor_reviews",
    [
      {
        booking_id: completedBooking.id,
        student_id: demoIds.student,
        tutor_id: faraiId,
        rating: 5,
        comment:
          "Clear explanations and great past-paper practice. Highly recommended.",
      },
    ],
    "booking_id"
  );
  log("attendance, reward ledger and tutor review");

  await upsert(
    "tutor_payout_destinations",
    [
      {
        tutor_id: faraiId,
        provider: "ecocash_usd",
        wallet_number: "+263770000000",
        currency: "USD",
        account_holder_name: "Farai N.",
        verification_status: "verified",
      },
    ],
    "tutor_id"
  );
  await upsert(
    "payment_transactions",
    [
      {
        booking_id: completedBooking.id,
        student_id: demoIds.student,
        tutor_id: faraiId,
        provider: "ecocash_usd",
        idempotency_key: "demo-payment-1",
        provider_reference: "DEMO-ECOCASH-1",
        agreed_lesson_fee_usd: 12,
        third_party_fee_usd: 0.3,
        infohub_fee_usd: 0,
        total_charged_usd: 12.3,
        status: "successful",
      },
    ],
    "idempotency_key"
  );
  log("payout destination + finance transaction");

  // 8. Donor commitment
  const donorRows = await select(
    "donor_profiles",
    `&user_id=eq.${demoIds.donor}`
  );
  const donor = donorRows[0];
  const referralRows = await select(
    "student_referrals",
    "&student_reference_code=eq.CASE-ZW-104"
  );
  if (donor && referralRows[0]) {
    await remove(
      "donor_commitments",
      `donor_id=eq.${donor.id}&referral_id=eq.${referralRows[0].id}`
    );
    await request(rest("donor_commitments"), {
      method: "POST",
      body: [
        {
          donor_id: donor.id,
          referral_id: referralRows[0].id,
          committed_amount_usd: 110,
          status: "committed",
        },
      ],
    });
    log("donor commitment");
  }

  // 9. One enquiry for the admin queue
  const existingEnquiry = await select(
    "contact_enquiries",
    "&contact=eq.demo.student%40infohubzim.test"
  );
  if (existingEnquiry.length === 0) {
    await request(rest("contact_enquiries"), {
      method: "POST",
      body: [
        {
          full_name: "Tendai Demo Student",
          contact: "demo.student@infohubzim.test",
          topic: "General Consultancy / Partnership",
          message: "I would like to discuss university shortlisting.",
          status: "new",
        },
      ],
    });
  }
  log("demo contact enquiry");

  console.log("\nSeed complete.");
  console.log(`Demo password: ${DEMO_PASSWORD}`);
  console.log("Accounts:");
  console.log(`  ${DEMO.student.email}   (student, active LMS enrolment)`);
  console.log(`  ${DEMO.parent.email}    (linked parent)`);
  console.log(`  ${DEMO.champion.email}  (approved champion)`);
  console.log(`  ${DEMO.host.email}      (approved host)`);
  console.log(`  ${DEMO.donor.email}     (verified donor)`);
  console.log(`  ${DEMO.admin.email}      (super admin)`);
  console.log(`  ${DEMO.student2.email}   (student, no enrolment)`);
  console.log(`  ${DEMO.pendingTutor.email} (pending tutor)`);
  console.log(`  ${DEMO.pendingHost.email}  (pending host)`);
  console.log(`  ${DEMO.pendingDonor.email} (pending donor)`);
  for (const tutor of TUTORS) console.log(`  ${tutor.email} (verified tutor)`);
}

main().catch((error) => {
  console.error("\nSeed failed:", error.message);
  process.exitCode = 1;
});
