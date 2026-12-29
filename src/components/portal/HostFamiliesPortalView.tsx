"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  Lock,
  ShieldAlert,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { submitHostApplication } from "@/app/actions/hosts";
import type { ActionState } from "@/lib/actions/types";
import type { HostData } from "@/lib/data/hosts";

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

const PATHWAY_TABS = [
  { id: "individual_host", label: "Individual / Family Host" },
  { id: "institutional_host", label: "Church / Institutional Host" },
  { id: "coordinator", label: "Volunteer Coordinator" },
  { id: "student_request", label: "Request Accommodation" },
] as const;

type Pathway = (typeof PATHWAY_TABS)[number]["id"];

const PURPOSES = [
  "Passport application / collection",
  "SAT / Standardised examination",
  "University entrance exam / interview",
  "Scholarship interview / registration",
  "Approved educational workshop",
];

interface HostFamiliesPortalViewProps {
  signedIn: boolean;
  data: HostData;
  userName: string | null;
}

export function HostFamiliesPortalView({
  signedIn,
  data,
  userName,
}: HostFamiliesPortalViewProps) {
  const router = useRouter();
  const [pathway, setPathway] = useState<Pathway>("individual_host");
  const [province, setProvince] = useState(
    data.host?.province ?? data.coordinator?.province ?? PROVINCES[0]
  );
  const [city, setCity] = useState(
    data.host?.city ?? data.coordinator?.city ?? ""
  );
  const [organisation, setOrganisation] = useState(
    data.host?.organisationName ?? ""
  );
  const [privateAddress, setPrivateAddress] = useState("");
  const [accommodationType, setAccommodationType] = useState(
    data.host?.accommodationType ?? "Spare bedroom"
  );
  const [capacity, setCapacity] = useState(
    String(data.host?.capacity ?? 1)
  );
  const [purpose, setPurpose] = useState(PURPOSES[0]);
  const [arrivalDate, setArrivalDate] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [isMinor, setIsMinor] = useState(false);
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [freeConfirmed, setFreeConfirmed] = useState(false);
  const [safeguardingAgreed, setSafeguardingAgreed] = useState(false);
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  if (!signedIn) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8">
        <Badge variant="primary">
          <Lock className="h-3.5 w-3.5" />
          Sign In Required
        </Badge>
        <h2 className="mt-3 font-display text-2xl font-bold text-ink">
          Sign in to join the Host Families network
        </h2>
        <p className="mt-2 max-w-xl text-sm text-ink-muted">
          Hosts, coordinators and students need an Info Hub account so
          verification, safeguarding checks and central matching can be
          recorded securely.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-canvas-muted"
          >
            Create an Account
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("pathway", pathway);
    formData.set("province", province);
    formData.set("city", city);
    formData.set("organisation", organisation);
    formData.set("privateAddress", privateAddress);
    formData.set("accommodationType", accommodationType);
    formData.set("capacity", capacity);
    formData.set("purpose", purpose);
    formData.set("arrivalDate", arrivalDate);
    formData.set("departureDate", departureDate);
    if (isMinor) formData.set("isMinor", "on");
    if (guardianConsent) formData.set("guardianConsent", "on");
    if (freeConfirmed) formData.set("freeConfirmed", "on");
    if (safeguardingAgreed) formData.set("safeguardingAgreed", "on");

    startTransition(async () => {
      const response = await submitHostApplication(formData);
      setResult(response);
      if (response.ok) {
        setPrivateAddress("");
        setFreeConfirmed(false);
        setSafeguardingAgreed(false);
        router.refresh();
      }
    });
  };

  const isHostPathway =
    pathway === "individual_host" || pathway === "institutional_host";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="text-sm">
          <p className="font-semibold text-ink">
            {userName ?? "Info Hub member"}
          </p>
          <p className="text-xs text-ink-muted">
            {data.host
              ? `Host profile · ${data.host.status}`
              : data.coordinator
                ? `Coordinator · ${data.coordinator.status}`
                : "No Host Families profile yet"}
          </p>
        </div>
        <Badge variant="neutral">
          {data.host?.status ??
            data.coordinator?.status ??
            `${data.requests.length} request(s)`}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-3">
        {PATHWAY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setPathway(tab.id);
              setResult(null);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              pathway === tab.id
                ? "bg-primary text-white"
                : "border border-line bg-surface text-ink-muted hover:bg-canvas-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {result?.message && (
        <div className="rounded-xl border border-primary/30 bg-primary-soft p-3.5 text-xs text-ink-on-soft">
          {result.message}
        </div>
      )}
      {result?.error && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 p-3.5 text-xs font-medium text-danger"
        >
          {result.error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-line bg-surface p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="host-province"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              Province
            </label>
            <select
              id="host-province"
              value={province}
              onChange={(event) => setProvince(event.target.value)}
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
            >
              {PROVINCES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="host-city"
              className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
            >
              City / Town
            </label>
            <input
              id="host-city"
              type="text"
              required
              maxLength={120}
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="e.g. Harare, Mutare, Lupane..."
              className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
            />
          </div>
        </div>

        {isHostPathway && (
          <>
            {pathway === "institutional_host" && (
              <div>
                <label
                  htmlFor="host-organisation"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Church / Organisation Name
                </label>
                <input
                  id="host-organisation"
                  type="text"
                  required
                  maxLength={200}
                  value={organisation}
                  onChange={(event) => setOrganisation(event.target.value)}
                  placeholder="Organisation name"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="host-address"
                className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Private Address (never published)
              </label>
              <input
                id="host-address"
                type="text"
                required
                maxLength={400}
                value={privateAddress}
                onChange={(event) => setPrivateAddress(event.target.value)}
                placeholder="Street, suburb, city"
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
              />
              <p className="mt-1 text-xs text-ink-muted">
                Only authorised Info Hub coordinators and administrators can
                see this address.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="host-accommodation-type"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Accommodation Type
                </label>
                <select
                  id="host-accommodation-type"
                  value={accommodationType}
                  onChange={(event) =>
                    setAccommodationType(event.target.value)
                  }
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                >
                  {[
                    "Spare bedroom",
                    "Guest room",
                    "Self-contained cottage",
                    "Mission house",
                    "Dormitory / church hall",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="host-capacity"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Guest Capacity
                </label>
                <input
                  id="host-capacity"
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={capacity}
                  onChange={(event) => setCapacity(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
            </div>
          </>
        )}

        {pathway === "student_request" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="host-purpose"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Purpose of Travel
                </label>
                <select
                  id="host-purpose"
                  value={purpose}
                  onChange={(event) => setPurpose(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                >
                  {PURPOSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="host-arrival"
                    className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                  >
                    Arrival
                  </label>
                  <input
                    id="host-arrival"
                    type="date"
                    required
                    value={arrivalDate}
                    onChange={(event) => setArrivalDate(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="host-departure"
                    className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                  >
                    Departure
                  </label>
                  <input
                    id="host-departure"
                    type="date"
                    required
                    value={departureDate}
                    onChange={(event) => setDepartureDate(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-xl border border-secondary/30 bg-secondary-soft p-4 text-xs">
              <div className="flex items-center gap-2 font-semibold text-secondary-text">
                <ShieldAlert className="h-4 w-4" />
                Age & Child-Safeguarding Pathway
              </div>
              <label className="flex items-center gap-2 text-ink">
                <input
                  type="checkbox"
                  checked={isMinor}
                  onChange={(event) => setIsMinor(event.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <span>Applicant is under 18 years old</span>
              </label>
              {isMinor && (
                <label className="flex items-start gap-2 text-ink">
                  <input
                    type="checkbox"
                    required
                    checked={guardianConsent}
                    onChange={(event) =>
                      setGuardianConsent(event.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <span>
                    I confirm written parent/guardian consent and guardian ID
                    verification will be provided. Unaccompanied minors are
                    never placed in unapproved private homes.
                  </span>
                </label>
              )}
            </div>
          </>
        )}

        <label className="flex items-start gap-2.5 text-xs text-ink">
          <input
            type="checkbox"
            required
            checked={freeConfirmed}
            onChange={(event) => setFreeConfirmed(event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-primary"
          />
          <span>
            I understand Info Hub Host Families is strictly voluntary and free
            of charge—no rent, fees, or commissions are permitted.
          </span>
        </label>

        {pathway !== "student_request" && (
          <label className="flex items-start gap-2.5 text-xs text-ink">
            <input
              type="checkbox"
              checked={safeguardingAgreed}
              onChange={(event) =>
                setSafeguardingAgreed(event.target.checked)
              }
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <span>
              I agree to the Info Hub safeguarding policy, central verification
              and physical site assessment.
            </span>
          </label>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          {pathway === "student_request"
            ? "Submit Accommodation Request"
            : "Submit for Central Verification"}
        </button>
      </form>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-ink">
            Your host / coordinator profile
          </h2>
          {data.host ? (
            <div className="mt-2 space-y-1 text-sm text-ink">
              <p>
                {data.host.category.replaceAll("_", " ")} · {data.host.city},{" "}
                {data.host.province}
              </p>
              <p className="text-ink-muted">
                {data.host.accommodationType} · capacity {data.host.capacity}
              </p>
              <p className="text-xs text-ink-muted">
                Status: {data.host.status}. Addresses stay private.
              </p>
            </div>
          ) : data.coordinator ? (
            <div className="mt-2 space-y-1 text-sm text-ink">
              <p>
                Coordinator · {data.coordinator.city},{" "}
                {data.coordinator.province}
              </p>
              <p className="text-xs text-ink-muted">
                Status: {data.coordinator.status}
              </p>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              No profile yet. Submit a pathway above.
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-ink">
            Your accommodation requests
          </h2>
          {data.requests.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">
              No requests submitted yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {data.requests.map((request) => (
                <li key={request.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {request.city}, {request.province}
                    </span>
                    <Badge variant="neutral">{request.status}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {request.purpose} · {request.arrivalDate} →{" "}
                    {request.departureDate}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {result?.ok && (
        <p className="flex items-center gap-2 text-xs text-primary-text">
          <CheckCircle2 className="h-4 w-4" />
          Your submission is queued for central Info Hub verification.
        </p>
      )}
    </div>
  );
}
