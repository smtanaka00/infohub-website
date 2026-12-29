import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface HostProfileView {
  id: string;
  category: string;
  organisationName: string | null;
  province: string;
  city: string;
  accommodationType: string;
  capacity: number;
  status: string;
}

export interface HostRequestView {
  id: string;
  province: string;
  city: string;
  purpose: string;
  arrivalDate: string;
  departureDate: string;
  isMinor: boolean;
  status: string;
  createdAt: string;
}

export interface CoordinatorView {
  id: string;
  province: string;
  city: string;
  status: string;
}

export interface HostData {
  host: HostProfileView | null;
  coordinator: CoordinatorView | null;
  requests: HostRequestView[];
}

export async function getHostData(userId: string): Promise<HostData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { host: null, coordinator: null, requests: [] };

  const [{ data: hostRow }, { data: coordinatorRow }, { data: requestRows }] =
    await Promise.all([
      supabase
        .from("host_profiles")
        .select(
          "id, host_category, organisation_name, province, city_town, accommodation_type, capacity, verification_status"
        )
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("host_coordinators")
        .select("id, assigned_province, assigned_city_town, status")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("accommodation_requests")
        .select(
          "id, destination_province, destination_city, purpose, arrival_date, departure_date, is_minor_applicant, status, created_at"
        )
        .eq("student_id", userId)
        .order("created_at", { ascending: false }),
    ]);

  return {
    host: hostRow
      ? {
          id: String(hostRow.id),
          category: String(hostRow.host_category),
          organisationName:
            (hostRow.organisation_name as string | null) ?? null,
          province: String(hostRow.province),
          city: String(hostRow.city_town),
          accommodationType: String(hostRow.accommodation_type),
          capacity: Number(hostRow.capacity ?? 1),
          status: String(hostRow.verification_status),
        }
      : null,
    coordinator: coordinatorRow
      ? {
          id: String(coordinatorRow.id),
          province: String(coordinatorRow.assigned_province),
          city: String(coordinatorRow.assigned_city_town),
          status: String(coordinatorRow.status),
        }
      : null,
    requests: ((requestRows ?? []) as Array<Record<string, unknown>>).map(
      (row) => ({
        id: String(row.id),
        province: String(row.destination_province),
        city: String(row.destination_city),
        purpose: String(row.purpose),
        arrivalDate: String(row.arrival_date),
        departureDate: String(row.departure_date),
        isMinor: row.is_minor_applicant === true,
        status: String(row.status),
        createdAt: String(row.created_at),
      })
    ),
  };
}
