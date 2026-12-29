import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

/**
 * Handles Supabase email links (confirmation, recovery, magic link).
 * Supports both PKCE `code` and `token_hash` links, then redirects to a safe
 * internal `next` path.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const typeParam = url.searchParams.get("type");
  const nextParam = url.searchParams.get("next") ?? "/dashboard";
  const next =
    nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    if (code) {
      await supabase.auth.exchangeCodeForSession(code);
    } else if (tokenHash && typeParam) {
      const type = typeParam as EmailOtpType;
      if (OTP_TYPES.has(type)) {
        await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
      }
    }
  }

  return NextResponse.redirect(new URL(next, url.origin));
}
