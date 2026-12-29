"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  HeartHandshake,
  Loader2,
  Lock,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  submitActivityReport,
  submitReferral,
} from "@/app/actions/champions";
import type { ActionState } from "@/lib/actions/types";
import type { ChampionData } from "@/lib/data/champions";

const ASSISTANCE_CATEGORIES = [
  "Application fees",
  "Examination fees",
  "Internet and connectivity",
  "Learning materials",
  "Academic documents",
  "Application-related expenses",
  "Other approved education-related support",
];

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

interface ChampionsPortalViewProps {
  signedIn: boolean;
  data: ChampionData;
  userName: string | null;
}

export function ChampionsPortalView({
  signedIn,
  data,
  userName,
}: ChampionsPortalViewProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"referral" | "report">("referral");
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const [schoolName, setSchoolName] = useState(
    data.profile?.schoolName ?? ""
  );
  const [province, setProvince] = useState(
    data.profile?.province ?? PROVINCES[0]
  );
  const [district, setDistrict] = useState(data.profile?.district ?? "");
  const [positionTitle, setPositionTitle] = useState(
    data.profile?.positionTitle ?? "Teacher"
  );
  const [academicLevel, setAcademicLevel] = useState("Form 6 (A-Level)");
  const [category, setCategory] = useState(ASSISTANCE_CATEGORIES[1]);
  const [estimatedUsd, setEstimatedUsd] = useState("");
  const [needSummary, setNeedSummary] = useState("");
  const [consentObtained, setConsentObtained] = useState(false);
  const [safeguardingAgreed, setSafeguardingAgreed] = useState(false);

  const [activityTitle, setActivityTitle] = useState("");
  const [activityDate, setActivityDate] = useState("");
  const [studentsReached, setStudentsReached] = useState("35");
  const [topics, setTopics] = useState("");
  const [reportSchool, setReportSchool] = useState(
    data.profile?.schoolName ?? ""
  );

  if (!signedIn) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8">
        <Badge variant="secondary">
          <Lock className="h-3.5 w-3.5" />
          Sign In Required
        </Badge>
        <h2 className="mt-3 font-display text-2xl font-bold text-ink">
          Sign in to submit referrals and reports
        </h2>
        <p className="mt-2 max-w-xl text-sm text-ink-muted">
          Opportunity Champions must use a verified Info Hub account so student
          referrals stay confidential and attributable.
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
            Create a Champion Account
          </Link>
        </div>
      </div>
    );
  }

  const submitReferralForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("schoolName", schoolName);
    formData.set("province", province);
    formData.set("district", district);
    formData.set("positionTitle", positionTitle);
    formData.set("academicLevel", academicLevel);
    formData.set("category", category);
    formData.set("estimatedUsd", estimatedUsd);
    formData.set("needSummary", needSummary);
    if (consentObtained) formData.set("consentObtained", "on");
    if (safeguardingAgreed) formData.set("safeguardingAgreed", "on");

    startTransition(async () => {
      const response = await submitReferral(formData);
      setResult(response);
      if (response.ok) {
        setNeedSummary("");
        setEstimatedUsd("");
        setConsentObtained(false);
        setSafeguardingAgreed(false);
        router.refresh();
      }
    });
  };

  const submitReportForm = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData();
    formData.set("schoolName", reportSchool);
    formData.set("activityTitle", activityTitle);
    formData.set("activityDate", activityDate);
    formData.set("studentsReached", studentsReached);
    formData.set("topics", topics);

    startTransition(async () => {
      const response = await submitActivityReport(formData);
      setResult(response);
      if (response.ok) {
        setActivityTitle("");
        setActivityDate("");
        setTopics("");
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
        <div className="text-sm">
          <p className="font-semibold text-ink">
            {userName ?? "Opportunity Champion"}
          </p>
          <p className="text-xs text-ink-muted">
            {data.profile
              ? `${data.profile.schoolName} · ${data.profile.status}`
              : "No champion profile yet — submitting a referral creates one for review."}
          </p>
        </div>
        <Badge variant={data.profile?.status === "approved" ? "primary" : "warning"}>
          {data.profile?.status ?? "new profile"}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-3">
        <button
          type="button"
          onClick={() => {
            setTab("referral");
            setResult(null);
          }}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "referral"
              ? "bg-primary text-white"
              : "border border-line bg-surface text-ink-muted hover:bg-canvas-muted"
          }`}
        >
          <HeartHandshake className="h-4 w-4" />
          Confidential Student Referral
        </button>
        <button
          type="button"
          onClick={() => {
            setTab("report");
            setResult(null);
          }}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold ${
            tab === "report"
              ? "bg-primary text-white"
              : "border border-line bg-surface text-ink-muted hover:bg-canvas-muted"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          School Activity Report
        </button>
      </div>

      {result?.message && (
        <div className="rounded-xl border border-primary/30 bg-primary-soft p-3.5 text-xs text-ink-on-soft">
          {result.message}
          {typeof result.data?.referenceCode === "string" && (
            <span className="mt-1 block font-mono font-semibold">
              Reference: {result.data.referenceCode}
            </span>
          )}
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

      {tab === "referral" ? (
        <div className="space-y-5">
          <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary-soft p-4 text-xs text-ink-on-soft">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary-text" />
            <span>
              Referrals are strictly confidential, reviewed by Info Hub before
              anonymised donor matching, and do not guarantee funding.
            </span>
          </div>

          <form
            onSubmit={submitReferralForm}
            className="space-y-4 rounded-2xl border border-line bg-surface p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="school-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  School Name
                </label>
                <input
                  id="school-name"
                  type="text"
                  required
                  maxLength={200}
                  value={schoolName}
                  onChange={(event) => setSchoolName(event.target.value)}
                  placeholder="e.g. Mutare High School"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="champion-province"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Province
                </label>
                <select
                  id="champion-province"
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
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="champion-district"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  District
                </label>
                <input
                  id="champion-district"
                  type="text"
                  required
                  maxLength={120}
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  placeholder="e.g. Mutare"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="champion-position"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Position
                </label>
                <input
                  id="champion-position"
                  type="text"
                  required
                  maxLength={120}
                  value={positionTitle}
                  onChange={(event) => setPositionTitle(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="academic-level"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Academic Level
                </label>
                <input
                  id="academic-level"
                  type="text"
                  required
                  maxLength={120}
                  value={academicLevel}
                  onChange={(event) => setAcademicLevel(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="assistance-category"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Assistance Category
                </label>
                <select
                  id="assistance-category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                >
                  {ASSISTANCE_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="estimated-amount"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Estimated Amount (USD)
                </label>
                <input
                  id="estimated-amount"
                  type="number"
                  min={1}
                  required
                  value={estimatedUsd}
                  onChange={(event) => setEstimatedUsd(event.target.value)}
                  placeholder="e.g. 75"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="need-summary"
                className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
              >
                Description of Need & Teacher Recommendation
              </label>
              <textarea
                id="need-summary"
                rows={4}
                required
                maxLength={4000}
                value={needSummary}
                onChange={(event) => setNeedSummary(event.target.value)}
                placeholder="Summarise academic commitment, financial barrier, and urgency..."
                className="mt-1.5 w-full rounded-xl border border-line bg-canvas p-3.5 text-base text-ink lg:text-sm"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={consentObtained}
                onChange={(event) => setConsentObtained(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary"
              />
              <span>
                I confirm student / guardian consent has been obtained for
                confidential Info Hub assessment.
              </span>
            </label>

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
                I agree to the Info Hub safeguarding policy and will handle all
                student information confidentially.
              </span>
            </label>

            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Confidential Referral
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={submitReportForm}
            className="space-y-4 rounded-2xl border border-line bg-surface p-6"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="report-school"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  School Name
                </label>
                <input
                  id="report-school"
                  type="text"
                  required
                  maxLength={200}
                  value={reportSchool}
                  onChange={(event) => setReportSchool(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="activity-title"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Workshop / Activity Title
                </label>
                <input
                  id="activity-title"
                  type="text"
                  required
                  maxLength={200}
                  value={activityTitle}
                  onChange={(event) => setActivityTitle(event.target.value)}
                  placeholder="e.g. Form 5 & 6 Scholarship Awareness Clinic"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="activity-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Date
                </label>
                <input
                  id="activity-date"
                  type="date"
                  required
                  value={activityDate}
                  onChange={(event) => setActivityDate(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="students-reached"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Students Reached
                </label>
                <input
                  id="students-reached"
                  type="number"
                  min={1}
                  required
                  value={studentsReached}
                  onChange={(event) => setStudentsReached(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
              <div className="sm:col-span-1">
                <label
                  htmlFor="activity-topics"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink-muted"
                >
                  Topics Covered
                </label>
                <input
                  id="activity-topics"
                  type="text"
                  required
                  maxLength={2000}
                  value={topics}
                  onChange={(event) => setTopics(event.target.value)}
                  placeholder="Scholarships, essays, financial aid"
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-base text-ink lg:text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit School Report
            </button>
          </form>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-ink">
            Your referrals
          </h2>
          {data.referrals.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">
              No referrals submitted yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {data.referrals.map((referral) => (
                <li key={referral.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-primary-text">
                      {referral.code}
                    </span>
                    <Badge variant="neutral">{referral.status}</Badge>
                  </div>
                  <p className="mt-1 text-ink">
                    {referral.schoolName} · {referral.category}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {referral.academicLevel}
                    {referral.amountUsd !== null
                      ? ` · $${referral.amountUsd}`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-display text-lg font-bold text-ink">
            Activity reports
          </h2>
          {data.reports.length === 0 ? (
            <p className="mt-2 text-sm text-ink-muted">
              No school activity reports yet.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {data.reports.map((report) => (
                <li key={report.id} className="py-3 text-sm">
                  <p className="font-semibold text-ink">{report.title}</p>
                  <p className="text-xs text-ink-muted">
                    {report.date} · {report.studentsReached} students reached
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
