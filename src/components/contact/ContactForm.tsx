"use client";

import { useState, useTransition, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { submitContact } from "@/app/actions/contact";
import type { ActionState } from "@/lib/actions/types";

const TOPICS = [
  "University Admissions & Scholarships",
  "Info Hub Tutor (Student / Tutor Registration)",
  "Mentorship & Student Learning Portal",
  "Info Hub Host Families (Host / Coordinator / Student Request)",
  "Opportunity Champions (Teacher Volunteer)",
  "General Consultancy / Partnership",
];

/**
 * Enquiry form backed by `contact_enquiries` and an optional Resend
 * notification. The database write is the source of truth; email delivery is
 * best-effort.
 */
export function ContactForm() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("name", name);
    formData.set("contact", contact);
    formData.set("topic", topic);
    formData.set("message", message);

    startTransition(async () => {
      const response = await submitContact(formData);
      setResult(response);
    });
  };

  if (result?.ok) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-primary-soft p-8">
        <CheckCircle2 className="h-8 w-8 text-primary-text" />
        <h2 className="mt-3 font-display text-2xl font-bold text-ink">
          Enquiry Received
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-on-soft">
          Thank you, <span className="font-semibold text-ink">{name}</span>.
          Your enquiry regarding{" "}
          <span className="font-semibold text-ink">{topic}</span> has been
          saved. Our team responds Monday – Friday, 08:00 – 17:00 CAT.
        </p>
        <button
          type="button"
          onClick={() => {
            setResult(null);
            setMessage("");
          }}
          className="mt-5 min-h-11 rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-canvas-muted"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-line bg-surface p-6 sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Full Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Tendai Moyo"
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Email or WhatsApp Number
          </label>
          <input
            id="contact-email"
            type="text"
            required
            maxLength={200}
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            placeholder="name@example.com or +263..."
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-topic"
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          Pathway / Enquiry Type
        </label>
        <select
          id="contact-topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
        >
          {TOPICS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
        >
          How can we help?
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          maxLength={4000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Share your academic level, province, or question..."
          className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
        />
      </div>

      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        {pending ? "Sending..." : "Submit Enquiry"}
      </button>
    </form>
  );
}
