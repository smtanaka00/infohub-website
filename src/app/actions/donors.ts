"use server";

import { revalidatePath } from "next/cache";
import { getActionContext, safeText } from "@/lib/actions/context";
import {
  AUTH_REQUIRED,
  NOT_CONFIGURED,
  type ActionState,
} from "@/lib/actions/types";

export async function commitDonation(
  formData: FormData
): Promise<ActionState> {
  const referralId = safeText(formData.get("referralId"), 80);
  const amount = Number(formData.get("amount"));

  if (!referralId) {
    return { ok: false, error: "Choose a verified case to support." };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, error: "Enter a valid commitment amount." };
  }

  const { supabase, user } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;
  if (!user) return AUTH_REQUIRED;

  const { data: existing } = await supabase
    .from("donor_profiles")
    .select("id, is_verified")
    .eq("user_id", user.id)
    .maybeSingle();

  let donor = existing;

  if (!donor) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .maybeSingle();

    const { data: created, error } = await supabase
      .from("donor_profiles")
      .insert({
        user_id: user.id,
        organisation_or_name:
          profile?.full_name || user.email || "Info Hub Donor",
        preferred_categories: [],
        is_verified: false,
      })
      .select("id, is_verified")
      .single();

    if (error || !created) {
      return {
        ok: false,
        error: "We could not create your donor profile. Please try again.",
      };
    }
    donor = created;
  }

  if (!donor.is_verified) {
    revalidatePath("/portal/donors");
    return {
      ok: false,
      code: "VERIFICATION_PENDING",
      error:
        "Your donor profile has been created and is pending Info Hub verification. You can commit once approved.",
    };
  }

  const { error } = await supabase.from("donor_commitments").insert({
    donor_id: donor.id,
    referral_id: referralId,
    committed_amount_usd: amount,
    status: "committed",
  });

  if (error) {
    return {
      ok: false,
      error:
        "We could not record the commitment. The case may no longer be available.",
    };
  }

  revalidatePath("/portal/donors");
  return {
    ok: true,
    message: "Commitment recorded. Info Hub will follow up with next steps.",
  };
}
