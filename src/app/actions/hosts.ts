"use server";

import { revalidatePath } from "next/cache";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";

const HOST_PATHWAYS = new Set([
  "individual_host",
  "institutional_host",
  "coordinator",
  "student_request",
]);

export async function submitHostApplication(
  formData: FormData
): Promise<ActionState> {
  const pathway = safeText(formData.get("pathway"), 40);
  const province = safeText(formData.get("province"), 80);
  const city = safeText(formData.get("city"), 120);
  const organisation = safeText(formData.get("organisation"), 200);
  const privateAddress = safeText(formData.get("privateAddress"), 400);
  const accommodationType = safeText(formData.get("accommodationType"), 120);
  const capacity = Number(formData.get("capacity") ?? 1);
  const purpose = safeText(formData.get("purpose"), 200);
  const arrivalDate = safeText(formData.get("arrivalDate"), 40);
  const departureDate = safeText(formData.get("departureDate"), 40);
  const isMinor = formData.get("isMinor") === "on";
  const guardianConsent = formData.get("guardianConsent") === "on";
  const freeConfirmed = formData.get("freeConfirmed") === "on";
  const safeguardingAgreed = formData.get("safeguardingAgreed") === "on";

  if (!HOST_PATHWAYS.has(pathway)) {
    return { ok: false, error: "Choose a valid pathway." };
  }
  if (!province || !city) {
    return { ok: false, error: "Add your province and city/town." };
  }
  if (!freeConfirmed) {
    return {
      ok: false,
      error: "Please confirm the Host Families network is strictly free.",
    };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  if (pathway === "individual_host" || pathway === "institutional_host") {
    if (!privateAddress || !accommodationType) {
      return {
        ok: false,
        error:
          "Add the private address and accommodation type. Addresses are never published.",
      };
    }
    if (!safeguardingAgreed) {
      return {
        ok: false,
        error: "Please agree to the safeguarding and free-hosting terms.",
      };
    }
    if (!Number.isFinite(capacity) || capacity < 1) {
      return { ok: false, error: "Enter a valid guest capacity." };
    }

    const { error } = await supabase.from("host_profiles").upsert(
      {
        user_id: user.id,
        host_category:
          pathway === "institutional_host"
            ? "church_institution"
            : "individual_family",
        organisation_name:
          pathway === "institutional_host" ? organisation || null : null,
        province,
        city_town: city,
        private_address: privateAddress,
        accommodation_type: accommodationType,
        capacity: Math.round(capacity),
        fee_usd: 0,
        safeguarding_signed: true,
        verification_status: "pending",
      },
      { onConflict: "user_id" }
    );

    if (error) {
      return {
        ok: false,
        error: "We could not save your host application. Please try again.",
      };
    }
    revalidatePath("/portal/host-families");
    return {
      ok: true,
      message: "Host application submitted for central verification.",
    };
  }

  if (pathway === "coordinator") {
    if (!safeguardingAgreed) {
      return { ok: false, error: "Please agree to the safeguarding policy." };
    }
    const { error } = await supabase.from("host_coordinators").upsert(
      {
        user_id: user.id,
        assigned_province: province,
        assigned_city_town: city,
        status: "pending",
      },
      { onConflict: "user_id" }
    );
    if (error) {
      return {
        ok: false,
        error: "We could not save your coordinator application.",
      };
    }
    revalidatePath("/portal/host-families");
    return {
      ok: true,
      message: "Coordinator application submitted for approval.",
    };
  }

  // Student accommodation request
  if (!purpose || !arrivalDate || !departureDate) {
    return {
      ok: false,
      error: "Add the purpose of travel and arrival/departure dates.",
    };
  }
  if (new Date(departureDate).getTime() < new Date(arrivalDate).getTime()) {
    return { ok: false, error: "Departure must be after arrival." };
  }
  if (isMinor && !guardianConsent) {
    return {
      ok: false,
      error: "Under-18 requests require written guardian consent.",
    };
  }

  const { error } = await supabase.from("accommodation_requests").insert({
    student_id: user.id,
    destination_province: province,
    destination_city: city,
    purpose,
    arrival_date: arrivalDate,
    departure_date: departureDate,
    is_minor_applicant: isMinor,
    guardian_consent_verified: isMinor ? guardianConsent : false,
    status: "submitted",
  });

  if (error) {
    return {
      ok: false,
      error: "We could not submit your accommodation request.",
    };
  }
  revalidatePath("/portal/host-families");
  return {
    ok: true,
    message: "Accommodation request submitted for central matching.",
  };
}
