"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { updateProfile } from "@/app/actions/account";
import type { ActionState } from "@/lib/actions/types";
import type { SessionProfile } from "@/lib/auth/session";

const PROVINCES = [
  "Harare",
  "Bulawayo",
  "Manicaland",
  "Midlands",
  "Masvingo",
  "Mashonaland Central",
  "Mashonaland East",
  "Mashonaland West",
  "Matabeleland North",
  "Matabeleland South",
];

export function ProfileForm({ profile }: { profile: SessionProfile }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name);
  const [city, setCity] = useState(profile.city_town ?? "");
  const [province, setProvince] = useState(profile.province ?? "");
  const [mobile, setMobile] = useState(profile.mobile_number ?? "");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("fullName", fullName);
    formData.set("city", city);
    formData.set("province", province);
    formData.set("mobile", mobile);
    startTransition(async () => {
      const response = await updateProfile(formData);
      setResult(response);
      if (response.ok) router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {result?.message && (
        <div className="rounded-xl border border-primary/30 bg-primary-soft p-3 text-xs text-ink-on-soft">
          {result.message}
        </div>
      )}
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            maxLength={120}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="profile-email"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Email
          </label>
          <input
            id="profile-email"
            type="email"
            value={profile.email}
            readOnly
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas-muted px-3.5 py-2.5 text-base text-ink-muted lg:text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="profile-city"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            City / Town
          </label>
          <input
            id="profile-city"
            type="text"
            maxLength={120}
            value={city}
            onChange={(event) => setCity(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="profile-province"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Province
          </label>
          <select
            id="profile-province"
            value={province}
            onChange={(event) => setProvince(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          >
            <option value="">Not set</option>
            {PROVINCES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label
            htmlFor="profile-mobile"
            className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
          >
            Mobile / WhatsApp
          </label>
          <input
            id="profile-mobile"
            type="tel"
            maxLength={40}
            value={mobile}
            onChange={(event) => setMobile(event.target.value)}
            placeholder="+263..."
            className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm focus:border-primary focus:outline-none"
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Save Profile
      </button>
    </form>
  );
}
