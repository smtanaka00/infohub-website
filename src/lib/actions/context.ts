import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getActionContext() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { supabase: null, user: null };
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export function safeText(value: FormDataEntryValue | null, max = 4000): string {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}
