"use server";

import { after } from "next/server";
import { getActionContext, safeText } from "@/lib/actions/context";
import { NOT_CONFIGURED, type ActionState } from "@/lib/actions/types";
import { notifyNewEnquiry } from "@/lib/email";

const TOPICS = new Set([
  "University Admissions & Scholarships",
  "Info Hub Tutor (Student / Tutor Registration)",
  "Mentorship & Student Learning Portal",
  "Info Hub Host Families (Host / Coordinator / Student Request)",
  "Opportunity Champions (Teacher Volunteer)",
  "General Consultancy / Partnership",
]);

export async function submitContact(formData: FormData): Promise<ActionState> {
  const name = safeText(formData.get("name"), 120);
  const contact = safeText(formData.get("contact"), 200);
  const topic = safeText(formData.get("topic"), 200);
  const message = safeText(formData.get("message"), 4000);

  if (!name || !contact || !message) {
    return {
      ok: false,
      error:
        "Please add your name, an email or WhatsApp number, and a short message.",
    };
  }

  const { supabase } = await getActionContext();
  if (!supabase) return NOT_CONFIGURED;

  const { error } = await supabase.from("contact_enquiries").insert({
    full_name: name,
    contact,
    topic: TOPICS.has(topic) ? topic : "General Consultancy / Partnership",
    message,
  });

  if (error) {
    return {
      ok: false,
      error:
        "We could not save your enquiry. Please try again or email info@infohubzim.com.",
    };
  }

  // Delivery is best-effort and must not block the response. The database
  // row is the source of truth; the email runs after the response is sent.
  const payload = { name, contact, topic, message };
  try {
    after(() => notifyNewEnquiry(payload));
  } catch {
    void notifyNewEnquiry(payload);
  }

  return { ok: true, message: "Enquiry received." };
}
