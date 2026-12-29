import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface ChampionProfile {
  id: string;
  schoolName: string;
  province: string;
  district: string;
  positionTitle: string;
  status: string;
  safeguardingSigned: boolean;
}

export interface ChampionReferral {
  id: string;
  code: string;
  schoolName: string;
  academicLevel: string;
  category: string;
  amountUsd: number | null;
  status: string;
  createdAt: string;
}

export interface ChampionReport {
  id: string;
  title: string;
  date: string;
  studentsReached: number;
}

export interface ChampionData {
  profile: ChampionProfile | null;
  referrals: ChampionReferral[];
  reports: ChampionReport[];
}

export async function getChampionData(
  userId: string
): Promise<ChampionData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { profile: null, referrals: [], reports: [] };

  const { data: profileRow } = await supabase
    .from("champion_profiles")
    .select(
      "id, school_name, province, district, position_title, status, safeguarding_signed"
    )
    .eq("user_id", userId)
    .maybeSingle();

  if (!profileRow) return { profile: null, referrals: [], reports: [] };

  const profile: ChampionProfile = {
    id: String(profileRow.id),
    schoolName: String(profileRow.school_name),
    province: String(profileRow.province),
    district: String(profileRow.district),
    positionTitle: String(profileRow.position_title),
    status: String(profileRow.status),
    safeguardingSigned: profileRow.safeguarding_signed === true,
  };

  const [{ data: referralRows }, { data: reportRows }] = await Promise.all([
    supabase
      .from("student_referrals")
      .select(
        "id, student_reference_code, school_name, academic_level, assistance_category, estimated_amount_usd, verification_status, created_at"
      )
      .eq("champion_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("champion_activity_reports")
      .select("id, activity_title, activity_date, students_reached")
      .eq("champion_id", profile.id)
      .order("activity_date", { ascending: false }),
  ]);

  return {
    profile,
    referrals: ((referralRows ?? []) as Array<Record<string, unknown>>).map(
      (row) => ({
        id: String(row.id),
        code: String(row.student_reference_code),
        schoolName: String(row.school_name),
        academicLevel: String(row.academic_level),
        category: String(row.assistance_category),
        amountUsd:
          row.estimated_amount_usd === null
            ? null
            : Number(row.estimated_amount_usd),
        status: String(row.verification_status),
        createdAt: String(row.created_at),
      })
    ),
    reports: ((reportRows ?? []) as Array<Record<string, unknown>>).map(
      (row) => ({
        id: String(row.id),
        title: String(row.activity_title),
        date: String(row.activity_date),
        studentsReached: Number(row.students_reached ?? 0),
      })
    ),
  };
}
