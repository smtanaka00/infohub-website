import { Suspense } from "react";
import { Award, Calendar, Lock, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { getSessionUser } from "@/lib/auth/session";
import {
  getParentData,
  type ParentLinkRequestView,
} from "@/lib/data/parent";
import { ParentLinkRequestForm } from "@/components/portal/ParentLinkRequestForm";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Parent & Guardian Dashboard",
  description:
    "Consent-gated Parent and Guardian dashboard for viewing linked student tutoring schedules, attendance, and progress summaries.",
  path: "/portal/parent",
  noIndex: true,
});

function LinkSection({
  requests,
  canRequest,
}: {
  requests: ParentLinkRequestView[];
  canRequest: boolean;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-line bg-surface p-6">
      <h2 className="font-display text-xl font-bold text-ink">
        Link a student
      </h2>
      <p className="mt-1 text-xs text-ink-muted">
        Requests are reviewed by Info Hub and only become active after the
        student&apos;s consent is verified.
      </p>
      {canRequest ? (
        <div className="mt-4">
          <ParentLinkRequestForm />
        </div>
      ) : (
        <p className="mt-3 rounded-xl border border-line bg-canvas p-3 text-xs text-ink-muted">
          A parent or guardian role is required to request a link. Register with
          the Parent role or contact Info Hub.
        </p>
      )}
      {requests.length > 0 && (
        <ul className="mt-4 divide-y divide-line">
          {requests.map((request) => (
            <li
              key={request.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-ink">{request.studentEmail}</p>
                <p className="text-xs text-ink-muted">
                  {request.relationship}
                  {request.adminNotes ? ` · ${request.adminNotes}` : ""}
                </p>
              </div>
              <span className="font-mono text-xs capitalize text-ink-muted">
                {request.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-ZW", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Harare",
  });
}

async function ParentContent() {
  const user = await getSessionUser();
  const data = user
    ? await getParentData(user.id)
    : { students: [], bookings: [], rewardsByStudent: [], linkRequests: [] };

  if (!user) {
    return (
      <>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <Calendar className="h-5 w-5 text-primary-text" />
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Upcoming Lessons
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              View scheduled ZIMSEC / Cambridge sessions, tutor verification
              status, and cancellation policies before booking.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-6">
            <ShieldCheck className="h-5 w-5 text-secondary-text" />
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Attendance & Progress
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Review verified lesson attendance, mentorship milestone summaries,
              and excused connectivity absences.
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-6">
            <Award className="h-5 w-5 text-accent-strong" />
            <h2 className="mt-3 font-display text-xl font-bold text-ink">
              Rewards & Payments
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Monitor earned Info Hub Rewards points and authorised EcoCash USD
              lesson receipts (0% Info Hub commission).
            </p>
          </div>
        </div>
        <div className="mt-8">
          <ButtonLink href="/login" variant="primary">
            Sign In to View Linked Student
          </ButtonLink>
        </div>
      </>
    );
  }

  const canRequest = (user.roles ?? []).some(
    (entry) => entry.role === "parent" && entry.status === "active"
  );

  if (data.students.length === 0) {
    return (
      <>
      <div className="mt-8 rounded-2xl border border-line bg-surface p-8">
        <ShieldCheck className="h-7 w-7 text-primary-text" />
        <h2 className="mt-3 font-display text-2xl font-bold text-ink">
          No linked students yet
        </h2>
        <p className="mt-2 max-w-xl text-sm text-ink-muted">
          Your account is active. A student must be linked with verified consent
          before their schedules, attendance and rewards appear here.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/contact" variant="primary">
            Request a Student Link
          </ButtonLink>
          <ButtonLink href="/dashboard" variant="neutral">
            Back to Dashboard
          </ButtonLink>
        </div>
      </div>
      <LinkSection requests={data.linkRequests} canRequest={canRequest} />
      </>
    );
  }

  return (
    <div className="mt-8 space-y-8">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {data.students.map((student) => {
          const rewards = data.rewardsByStudent.find(
            (item) => item.studentId === student.studentId
          );
          return (
            <div
              key={student.studentId}
              className="rounded-2xl border border-line bg-surface p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="neutral">{student.relationship}</Badge>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-primary-text">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Consent verified
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-ink">
                {student.fullName}
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                {[student.city, student.province]
                  .filter(Boolean)
                  .join(", ") || "Zimbabwe"}
              </p>
              <p className="mt-4 font-mono text-xs text-ink-muted">
                Info Hub Rewards
              </p>
              <p className="font-display text-2xl font-extrabold text-primary-text">
                {rewards?.points ?? 0} pts
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-display text-2xl font-bold text-ink">
          Lessons & Attendance
        </h2>
        {data.bookings.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">
            No lessons booked yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {data.bookings.map((booking) => (
              <li
                key={booking.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-ink">
                    {booking.subject} · {booking.studentName}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {booking.tutorName} ·{" "}
                    {booking.slotLabel ?? formatDate(booking.scheduledStart)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">{booking.status}</Badge>
                  {booking.attendanceStatus && (
                    <Badge
                      variant={
                        booking.completionConfirmed ? "primary" : "neutral"
                      }
                    >
                      {booking.completionConfirmed
                        ? "completed"
                        : booking.attendanceStatus}
                    </Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <LinkSection requests={data.linkRequests} canRequest={canRequest} />
    </div>
  );
}

export default function ParentPortalPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <Badge variant="primary">Consent-Gated Access</Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Parent & Guardian Dashboard
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          Track your linked student’s subjects, verified tutors, upcoming
          lessons, attendance records, and Info Hub Rewards—while respecting
          age, consent, and safeguarding boundaries.
        </p>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-primary/25 bg-primary-soft p-5 text-sm">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary-text" />
        <div>
          <p className="font-semibold text-ink">
            Student Communication Privacy Policy
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink-on-soft">
            Per Info Hub safeguarding rules, parents and guardians do not
            automatically receive unrestricted access to private
            student-mentor or student-tutor messages. This dashboard only shows
            consented schedules, attendance and rewards.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
            Loading linked student data…
          </div>
        }
      >
        <ParentContent />
      </Suspense>
    </div>
  );
}
