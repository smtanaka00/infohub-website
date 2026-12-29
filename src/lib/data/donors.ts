import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface DonorCase {
  id: string;
  code: string;
  province: string;
  level: string;
  category: string;
  amountUsd: number | null;
  status: string;
}

export interface DonorProfileView {
  id: string;
  organisation: string;
  isVerified: boolean;
}

export interface DonorCommitmentView {
  id: string;
  caseCode: string | null;
  amountUsd: number;
  status: string;
  createdAt: string;
}

export interface DonorData {
  cases: DonorCase[];
  donor: DonorProfileView | null;
  commitments: DonorCommitmentView[];
}

export async function getDonorData(userId: string | null): Promise<DonorData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { cases: [], donor: null, commitments: [] };

  const { data: caseRows } = await supabase
    .from("anonymised_referrals")
    .select(
      "id, student_reference_code, province, academic_level, assistance_category, estimated_amount_usd, verification_status"
    )
    .order("created_at", { ascending: false });

  const cases = ((caseRows ?? []) as Array<Record<string, unknown>>).map(
    (row) => ({
      id: String(row.id),
      code: String(row.student_reference_code),
      province: String(row.province),
      level: String(row.academic_level),
      category: String(row.assistance_category),
      amountUsd:
        row.estimated_amount_usd === null
          ? null
          : Number(row.estimated_amount_usd),
      status: String(row.verification_status),
    })
  );

  if (!userId) return { cases, donor: null, commitments: [] };

  const { data: donorRow } = await supabase
    .from("donor_profiles")
    .select("id, organisation_or_name, is_verified")
    .eq("user_id", userId)
    .maybeSingle();

  if (!donorRow) return { cases, donor: null, commitments: [] };

  const donor: DonorProfileView = {
    id: String(donorRow.id),
    organisation: String(donorRow.organisation_or_name),
    isVerified: donorRow.is_verified === true,
  };

  const { data: commitmentRows } = await supabase
    .from("donor_commitments")
    .select("id, referral_id, committed_amount_usd, status, created_at")
    .eq("donor_id", donor.id)
    .order("created_at", { ascending: false });

  const caseCodeById = new Map(cases.map((item) => [item.id, item.code]));

  return {
    cases,
    donor,
    commitments: ((commitmentRows ?? []) as Array<Record<string, unknown>>).map(
      (row) => ({
        id: String(row.id),
        caseCode: caseCodeById.get(String(row.referral_id)) ?? null,
        amountUsd: Number(row.committed_amount_usd ?? 0),
        status: String(row.status),
        createdAt: String(row.created_at),
      })
    ),
  };
}
