interface EmailInput {
  to: string;
  subject: string;
  text: string;
}

interface EmailResult {
  sent: boolean;
  reason?: "not_configured" | "provider_error";
}

/**
 * Optional transactional email via Resend. When RESEND_API_KEY is absent the
 * app keeps working and simply skips delivery; the database remains the source
 * of truth for enquiries and portal submissions.
 */
export async function sendEmail(input: EmailInput): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { sent: false, reason: "not_configured" };

  const from =
    process.env.EMAIL_FROM ?? "Info Hub Zimbabwe <noreply@infohubzim.com>";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch("https://api.resend.com/emails", {
      signal: controller.signal,
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        text: input.text,
      }),
    });

    if (!response.ok) return { sent: false, reason: "provider_error" };
    return { sent: true };
  } catch {
    return { sent: false, reason: "provider_error" };
  } finally {
    clearTimeout(timeout);
  }
}

export async function notifyNewEnquiry(input: {
  name: string;
  contact: string;
  topic: string;
  message: string;
}): Promise<EmailResult> {
  const to =
    process.env.CONTACT_NOTIFICATION_EMAIL ?? "info@infohubzim.com";
  return sendEmail({
    to,
    subject: `New Info Hub enquiry: ${input.topic}`,
    text: [
      `Name: ${input.name}`,
      `Contact: ${input.contact}`,
      `Topic: ${input.topic}`,
      "",
      input.message,
    ].join("\n"),
  });
}
