import { createSupabaseServerClient } from "@/lib/supabase/server";
import { activeRoleIds, type SessionUser } from "@/lib/auth/session";

type Supabase = NonNullable<
  Awaited<ReturnType<typeof createSupabaseServerClient>>
>;

export interface AdminProfileRef {
  id: string;
  full_name: string;
  email: string;
  city_town: string | null;
  province: string | null;
}

export interface AdminRoleRow {
  id: string;
  user_id: string;
  role: string;
  status: string;
  created_at: string;
  profile: AdminProfileRef | null;
}

export interface AdminTutorRow {
  id: string;
  user_id: string;
  slug: string | null;
  verification_status: string;
  subjects: string[];
  curricula: string[];
  academic_levels: string[];
  hourly_rate_usd: number;
  bio: string | null;
  is_accepting_bookings: boolean;
  created_at: string;
  profile: AdminProfileRef | null;
}

export interface AdminChampionRow {
  id: string;
  user_id: string;
  school_name: string;
  province: string;
  district: string;
  position_title: string;
  status: string;
  safeguarding_signed: boolean;
  created_at: string;
  profile: AdminProfileRef | null;
}

export interface AdminHostRow {
  id: string;
  user_id: string;
  host_category: string;
  organisation_name: string | null;
  province: string;
  city_town: string;
  private_address: string;
  accommodation_type: string;
  capacity: number;
  verification_status: string;
  created_at: string;
  profile: AdminProfileRef | null;
}

export interface AdminCoordinatorRow {
  id: string;
  user_id: string;
  assigned_province: string;
  assigned_city_town: string;
  status: string;
  created_at: string;
  profile: AdminProfileRef | null;
}

export interface AdminDonorRow {
  id: string;
  user_id: string;
  organisation_or_name: string;
  is_verified: boolean;
  created_at: string;
  profile: AdminProfileRef | null;
}

export interface AdminReferralRow {
  id: string;
  student_reference_code: string;
  school_name: string;
  academic_level: string;
  assistance_category: string;
  estimated_amount_usd: number | null;
  need_summary: string;
  verification_status: string;
  created_at: string;
}

export interface AdminEnquiryRow {
  id: string;
  full_name: string;
  contact: string;
  topic: string;
  message: string;
  status: string;
  created_at: string;
}

export interface AdminEnrolmentRow {
  id: string;
  student_id: string;
  programme_id: string;
  programmeSlug: string | null;
  status: string;
  payment_verified: boolean;
  created_at: string;
  student: AdminProfileRef | null;
  programmeTitle: string | null;
}

export interface AdminParentLinkRow {
  id: string;
  parent_id: string;
  student_email: string;
  relationship: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
  parent: AdminProfileRef | null;
}

export interface AdminPaymentRow {
  id: string;
  student_id: string;
  tutor_id: string;
  agreed_lesson_fee_usd: number;
  total_charged_usd: number;
  status: string;
  provider_reference: string | null;
  created_at: string;
  studentName: string | null;
  tutorName: string | null;
}

export interface AdminProgramme {
  slug: string;
  title: string;
  cohort_label: string;
}

export interface AdminData {
  roles: AdminRoleRow[];
  tutors: AdminTutorRow[];
  champions: AdminChampionRow[];
  hosts: AdminHostRow[];
  coordinators: AdminCoordinatorRow[];
  donors: AdminDonorRow[];
  referrals: AdminReferralRow[];
  enquiries: AdminEnquiryRow[];
  enrolments: AdminEnrolmentRow[];
  parentLinks: AdminParentLinkRow[];
  payments: AdminPaymentRow[];
  programmes: AdminProgramme[];
}

const EMPTY: AdminData = {
  roles: [],
  tutors: [],
  champions: [],
  hosts: [],
  coordinators: [],
  donors: [],
  referrals: [],
  enquiries: [],
  enrolments: [],
  parentLinks: [],
  payments: [],
  programmes: [],
};

function str(value: unknown): string {
  return String(value ?? "");
}

function num(value: unknown): number {
  return Number(value ?? 0);
}

function ref(value: unknown): AdminProfileRef | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  return {
    id: str(row.id),
    full_name: str(row.full_name),
    email: str(row.email),
    city_town: (row.city_town as string | null) ?? null,
    province: (row.province as string | null) ?? null,
  };
}

async function profilesById(
  supabase: Supabase,
  ids: string[]
): Promise<Map<string, AdminProfileRef>> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (unique.length === 0) return new Map();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, email, city_town, province")
    .in("id", unique);
  return new Map(
    ((data ?? []) as Array<Record<string, unknown>>).map((row) => [
      str(row.id),
      ref(row)!,
    ])
  );
}

/**
 * Loads the queues the current admin role is allowed to see. RLS is the final
 * authority; the role checks below only avoid pointless queries and shape the
 * console navigation.
 */
export async function getAdminData(user: SessionUser): Promise<AdminData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return EMPTY;

  const roles = activeRoleIds(user);
  const isSuper = roles.includes("super_admin");
  const canContent = isSuper || roles.includes("admin_content");
  const canProgramme = isSuper || roles.includes("admin_programme");
  const canTutor = isSuper || roles.includes("admin_tutor_verification");
  const canFinance = isSuper || roles.includes("admin_finance");

  const [
    roleRows,
    tutorRows,
    championRows,
    hostRows,
    coordinatorRows,
    donorRows,
    referralRows,
    enquiryRows,
    enrolmentRows,
    parentLinkRows,
    paymentRows,
    programmeRows,
  ] = await Promise.all([
    supabase
      .from("user_roles")
      .select("id, user_id, role, status, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    canTutor
      ? supabase
          .from("tutor_profiles")
          .select(
            "id, user_id, slug, verification_status, subjects, curricula, academic_levels, hourly_rate_usd, bio, is_accepting_bookings, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canProgramme
      ? supabase
          .from("champion_profiles")
          .select(
            "id, user_id, school_name, province, district, position_title, status, safeguarding_signed, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canProgramme
      ? supabase
          .from("host_profiles")
          .select(
            "id, user_id, host_category, organisation_name, province, city_town, private_address, accommodation_type, capacity, verification_status, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canProgramme
      ? supabase
          .from("host_coordinators")
          .select(
            "id, user_id, assigned_province, assigned_city_town, status, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canFinance
      ? supabase
          .from("donor_profiles")
          .select(
            "id, user_id, organisation_or_name, is_verified, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canProgramme
      ? supabase
          .from("student_referrals")
          .select(
            "id, student_reference_code, school_name, academic_level, assistance_category, estimated_amount_usd, need_summary, verification_status, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canContent
      ? supabase
          .from("contact_enquiries")
          .select("id, full_name, contact, topic, message, status, created_at")
          .order("created_at", { ascending: false })
          .limit(200)
      : Promise.resolve({ data: [] }),
    canProgramme
      ? supabase
          .from("mentorship_enrollments")
          .select(
            "id, student_id, programme_id, status, payment_verified, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canProgramme
      ? supabase
          .from("parent_link_requests")
          .select(
            "id, parent_id, student_email, relationship, status, admin_notes, created_at"
          )
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [] }),
    canFinance
      ? supabase
          .from("payment_transactions")
          .select(
            "id, student_id, tutor_id, agreed_lesson_fee_usd, total_charged_usd, status, provider_reference, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(200)
      : Promise.resolve({ data: [] }),
    supabase
      .from("mentorship_programmes")
      .select("id, slug, title, cohort_label")
      .eq("is_active", true)
      .order("title"),
  ]);

  const rolesData = (roleRows.data ?? []) as Array<Record<string, unknown>>;
  const tutorsData = (tutorRows.data ?? []) as Array<Record<string, unknown>>;
  const championsData = (championRows.data ?? []) as Array<Record<string, unknown>>;
  const hostsData = (hostRows.data ?? []) as Array<Record<string, unknown>>;
  const coordinatorsData = (coordinatorRows.data ?? []) as Array<Record<string, unknown>>;
  const donorsData = (donorRows.data ?? []) as Array<Record<string, unknown>>;
  const enrolmentsData = (enrolmentRows.data ?? []) as Array<Record<string, unknown>>;
  const parentLinksData = (parentLinkRows.data ?? []) as Array<Record<string, unknown>>;
  const paymentsData = (paymentRows.data ?? []) as Array<Record<string, unknown>>;

  const profileIds = [
    ...rolesData.map((row) => str(row.user_id)),
    ...tutorsData.map((row) => str(row.user_id)),
    ...championsData.map((row) => str(row.user_id)),
    ...hostsData.map((row) => str(row.user_id)),
    ...coordinatorsData.map((row) => str(row.user_id)),
    ...donorsData.map((row) => str(row.user_id)),
    ...enrolmentsData.map((row) => str(row.student_id)),
    ...parentLinksData.map((row) => str(row.parent_id)),
    ...paymentsData.map((row) => str(row.student_id)),
  ];
  const profileMap = await profilesById(supabase, profileIds);

  const tutorIds = Array.from(
    new Set(paymentsData.map((row) => str(row.tutor_id)))
  );
  let tutorNames = new Map<string, string>();
  if (tutorIds.length > 0) {
    const { data } = await supabase
      .from("tutor_directory")
      .select("id, full_name")
      .in("id", tutorIds);
    tutorNames = new Map(
      ((data ?? []) as Array<Record<string, unknown>>).map((row) => [
        str(row.id),
        str(row.full_name),
      ])
    );
  }

  const programmeTitleById = new Map(
    ((programmeRows.data ?? []) as Array<Record<string, unknown>>).map(
      (row) => [str(row.id), str(row.title)]
    )
  );
  const programmeSlugById = new Map(
    ((programmeRows.data ?? []) as Array<Record<string, unknown>>).map(
      (row) => [str(row.id), str(row.slug)]
    )
  );

  return {
    roles: rolesData.map((row) => ({
      id: str(row.id),
      user_id: str(row.user_id),
      role: str(row.role),
      status: str(row.status),
      created_at: str(row.created_at),
      profile: profileMap.get(str(row.user_id)) ?? null,
    })),
    tutors: tutorsData.map((row) => ({
      id: str(row.id),
      user_id: str(row.user_id),
      slug: (row.slug as string | null) ?? null,
      verification_status: str(row.verification_status),
      subjects: (row.subjects as string[]) ?? [],
      curricula: (row.curricula as string[]) ?? [],
      academic_levels: (row.academic_levels as string[]) ?? [],
      hourly_rate_usd: num(row.hourly_rate_usd),
      bio: (row.bio as string | null) ?? null,
      is_accepting_bookings: row.is_accepting_bookings !== false,
      created_at: str(row.created_at),
      profile: profileMap.get(str(row.user_id)) ?? null,
    })),
    champions: championsData.map((row) => ({
      id: str(row.id),
      user_id: str(row.user_id),
      school_name: str(row.school_name),
      province: str(row.province),
      district: str(row.district),
      position_title: str(row.position_title),
      status: str(row.status),
      safeguarding_signed: row.safeguarding_signed === true,
      created_at: str(row.created_at),
      profile: profileMap.get(str(row.user_id)) ?? null,
    })),
    hosts: hostsData.map((row) => ({
      id: str(row.id),
      user_id: str(row.user_id),
      host_category: str(row.host_category),
      organisation_name: (row.organisation_name as string | null) ?? null,
      province: str(row.province),
      city_town: str(row.city_town),
      private_address: str(row.private_address),
      accommodation_type: str(row.accommodation_type),
      capacity: num(row.capacity),
      verification_status: str(row.verification_status),
      created_at: str(row.created_at),
      profile: profileMap.get(str(row.user_id)) ?? null,
    })),
    coordinators: coordinatorsData.map((row) => ({
      id: str(row.id),
      user_id: str(row.user_id),
      assigned_province: str(row.assigned_province),
      assigned_city_town: str(row.assigned_city_town),
      status: str(row.status),
      created_at: str(row.created_at),
      profile: profileMap.get(str(row.user_id)) ?? null,
    })),
    donors: donorsData.map((row) => ({
      id: str(row.id),
      user_id: str(row.user_id),
      organisation_or_name: str(row.organisation_or_name),
      is_verified: row.is_verified === true,
      created_at: str(row.created_at),
      profile: profileMap.get(str(row.user_id)) ?? null,
    })),
    referrals: (
      (referralRows.data ?? []) as Array<Record<string, unknown>>
    ).map((row) => ({
      id: str(row.id),
      student_reference_code: str(row.student_reference_code),
      school_name: str(row.school_name),
      academic_level: str(row.academic_level),
      assistance_category: str(row.assistance_category),
      estimated_amount_usd:
        row.estimated_amount_usd === null
          ? null
          : num(row.estimated_amount_usd),
      need_summary: str(row.need_summary),
      verification_status: str(row.verification_status),
      created_at: str(row.created_at),
    })),
    enquiries: (
      (enquiryRows.data ?? []) as Array<Record<string, unknown>>
    ).map((row) => ({
      id: str(row.id),
      full_name: str(row.full_name),
      contact: str(row.contact),
      topic: str(row.topic),
      message: str(row.message),
      status: str(row.status),
      created_at: str(row.created_at),
    })),
    enrolments: enrolmentsData.map((row) => ({
      id: str(row.id),
      student_id: str(row.student_id),
      programme_id: str(row.programme_id),
      programmeSlug:
        programmeSlugById.get(str(row.programme_id)) ?? null,
      status: str(row.status),
      payment_verified: row.payment_verified === true,
      created_at: str(row.created_at),
      student: profileMap.get(str(row.student_id)) ?? null,
      programmeTitle:
        programmeTitleById.get(str(row.programme_id)) ?? null,
    })),
    parentLinks: parentLinksData.map((row) => ({
      id: str(row.id),
      parent_id: str(row.parent_id),
      student_email: str(row.student_email),
      relationship: str(row.relationship),
      status: str(row.status),
      admin_notes: (row.admin_notes as string | null) ?? null,
      created_at: str(row.created_at),
      parent: profileMap.get(str(row.parent_id)) ?? null,
    })),
    payments: paymentsData.map((row) => ({
      id: str(row.id),
      student_id: str(row.student_id),
      tutor_id: str(row.tutor_id),
      agreed_lesson_fee_usd: num(row.agreed_lesson_fee_usd),
      total_charged_usd: num(row.total_charged_usd),
      status: str(row.status),
      provider_reference: (row.provider_reference as string | null) ?? null,
      created_at: str(row.created_at),
      studentName: profileMap.get(str(row.student_id))?.full_name ?? null,
      tutorName: tutorNames.get(str(row.tutor_id)) ?? null,
    })),
    programmes: (
      (programmeRows.data ?? []) as Array<Record<string, unknown>>
    ).map((row) => ({
      slug: str(row.slug),
      title: str(row.title),
      cohort_label: str(row.cohort_label),
    })),
  };
}
