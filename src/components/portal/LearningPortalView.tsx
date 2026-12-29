"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CheckCircle2,
  FileText,
  History,
  Loader2,
  Lock,
  Send,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { submitAssignment } from "@/app/actions/learning";
import type { ActionState } from "@/lib/actions/types";
import type {
  LearningAssignment,
  LearningData,
  LearningModule,
  LearningSubmission,
} from "@/lib/data/learning";

interface LearningPortalViewProps {
  data: LearningData;
  signedIn: boolean;
}

const PREVIEW_MODULES: LearningModule[] = [
  {
    id: "preview-mod-1",
    title: "Module 1: Scholarship & University Strategy",
    description:
      "Map your academic profile, target countries, and funding strategy.",
    lessons: [
      {
        id: "preview-lesson-1",
        title: "Mapping Your Academic Profile & Target Countries",
        content: null,
      },
      {
        id: "preview-lesson-2",
        title: "Understanding Financial Aid vs Merit Scholarships",
        content: null,
      },
    ],
    assignments: [
      {
        id: "preview-assignment-1",
        title: "Draft Your 3-University Shortlist & Funding Matrix",
        instructions:
          "List three universities, their deadlines, funding options, and referee requirements.",
        dueAt: "2027-01-30T21:59:00+00:00",
        submissions: [
          {
            id: "preview-submission-1",
            version: 1,
            status: "resubmission_requested",
            text: "Initial shortlist: University of Cape Town (Mastercard), University of Edinburgh (Chevening), TU Munich (DAAD).",
            grade: null,
            feedback:
              "Strong shortlist! Please add exact application deadlines and referee requirements for each programme.",
            submittedAt: "2026-12-20T14:15:00+02:00",
          },
        ],
      },
    ],
  },
  {
    id: "preview-mod-2",
    title: "Module 2: Personal Statements & Leadership Narrative",
    description:
      "Structure authentic impact stories and avoid generic clichés.",
    lessons: [
      {
        id: "preview-lesson-3",
        title: "Structuring Authentic Zimbabwean Impact Stories",
        content: null,
      },
      {
        id: "preview-lesson-4",
        title: "Avoiding Generic Clichés in Motivation Letters",
        content: null,
      },
    ],
    assignments: [
      {
        id: "preview-assignment-2",
        title: "Submit Personal Statement Draft (500 words)",
        instructions:
          "Write a 500-word draft focused on one concrete impact story.",
        dueAt: "2027-02-14T21:59:00+00:00",
        submissions: [],
      },
    ],
  },
];

function statusVariant(status: string) {
  if (status === "resubmission_requested") return "warning" as const;
  if (status === "graded") return "success" as const;
  return "primary" as const;
}

function formatDue(value: string) {
  return new Date(value).toLocaleDateString("en-ZW", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Harare",
  });
}

function AssignmentCard({
  assignment,
  draft,
  onDraft,
  onSubmit,
  pending,
  disabled,
}: {
  assignment: LearningAssignment;
  draft: string;
  onDraft: (value: string) => void;
  onSubmit: () => void;
  pending: boolean;
  disabled: boolean;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
          <FileText className="h-4 w-4" />
          Assignment
        </div>
        <Badge variant="secondary">Due {formatDue(assignment.dueAt)}</Badge>
      </div>
      <h4 className="mt-2 font-display text-xl font-bold text-ink">
        {assignment.title}
      </h4>
      <p className="mt-1 text-sm text-ink-muted">{assignment.instructions}</p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="mt-4 space-y-3"
      >
        <textarea
          rows={4}
          value={draft}
          onChange={(event) => onDraft(event.target.value)}
          maxLength={20000}
          disabled={disabled}
          placeholder="Type your response (previous versions and mentor feedback are preserved)..."
          className="w-full rounded-xl border border-line bg-canvas p-3.5 text-base text-ink focus:border-primary focus:outline-none disabled:opacity-60 lg:text-sm"
        />
        <button
          type="submit"
          disabled={pending || disabled || !draft.trim()}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          Submit New Version (v{assignment.submissions.length + 1})
        </button>
      </form>

      <div className="mt-6 border-t border-line pt-5">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-ink-muted">
          <History className="h-4 w-4" />
          Submission & Feedback History
        </div>
        {assignment.submissions.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No submissions yet. Your first version will appear here.
          </p>
        ) : (
          <div className="mt-3 space-y-3">
            {assignment.submissions.map((submission) => (
              <div
                key={submission.id}
                className="rounded-xl border border-line bg-canvas p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-ink">
                    Version {submission.version} ·{" "}
                    {submission.submittedAt === "Just now"
                      ? "Just now"
                      : new Date(submission.submittedAt).toLocaleString(
                          "en-ZW",
                          { timeZone: "Africa/Harare" }
                        )}
                  </span>
                  <Badge variant={statusVariant(submission.status)}>
                    {submission.status.replaceAll("_", " ")}
                  </Badge>
                </div>
                {submission.text && (
                  <p className="mt-2 whitespace-pre-wrap text-sm text-ink">
                    {submission.text}
                  </p>
                )}
                {submission.feedback && (
                  <div className="mt-2.5 rounded-lg border border-primary/20 bg-surface p-2.5 text-ink-muted">
                    <strong className="text-primary-text">
                      Mentor Feedback:
                    </strong>{" "}
                    {submission.feedback}
                  </div>
                )}
                {submission.grade && (
                  <p className="mt-2 font-semibold text-primary-text">
                    Grade: {submission.grade}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function LearningPortalView({ data, signedIn }: LearningPortalViewProps) {
  const router = useRouter();
  const [preview, setPreview] = useState(false);
  const [previewSubmissions, setPreviewSubmissions] = useState<
    Record<string, LearningSubmission[]>
  >({});
  const [activeModuleId, setActiveModuleId] = useState(
    data.modules[0]?.id ?? PREVIEW_MODULES[0].id
  );
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const modules = useMemo(() => {
    if (!preview) return data.modules;
    return PREVIEW_MODULES.map((module) => ({
      ...module,
      assignments: module.assignments.map((assignment) => ({
        ...assignment,
        submissions: [
          ...(previewSubmissions[assignment.id] ?? []),
          ...assignment.submissions,
        ],
      })),
    }));
  }, [data.modules, preview, previewSubmissions]);

  const activeModule =
    modules.find((module) => module.id === activeModuleId) ?? modules[0];

  const completedModules = modules.filter((module) =>
    module.assignments.some((assignment) => assignment.submissions.length > 0)
  ).length;

  if (!data.enrolled && !preview) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 sm:p-10">
        <div className="max-w-xl">
          <Badge variant="secondary">
            <Lock className="h-3.5 w-3.5" />
            Restricted Access
          </Badge>
          <h2 className="mt-4 font-display text-3xl font-bold text-ink">
            Active Paid Mentorship Enrolment Required
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            The Student Learning Portal is not a public resource library. Access
            is restricted to students actively enrolled in an approved, paid
            Info Hub mentorship cohort. Expired, withdrawn, or inactive
            enrolments lose access automatically.
          </p>
          {signedIn && (
            <p className="mt-3 rounded-xl border border-accent/50 bg-accent-soft p-3 text-xs text-ink">
              You are signed in, but no active paid enrolment was found. Contact
              Info Hub to enrol.
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/mentorship"
              className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              View Mentorship Programmes
            </Link>
            <button
              type="button"
              onClick={() => {
                setPreview(true);
                setActiveModuleId(PREVIEW_MODULES[0].id);
              }}
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:bg-canvas-muted"
            >
              Preview Enrolled Student View
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!activeModule) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-sm text-ink-muted">
        Your cohort materials are being prepared. Check back soon.
      </div>
    );
  }

  const submitFor = (assignment: LearningAssignment) => {
    const text = (drafts[assignment.id] ?? "").trim();
    if (!text) return;

    if (preview) {
      setPreviewSubmissions((previous) => {
        const existing = previous[assignment.id] ?? [];
        const nextVersion = assignment.submissions.length + existing.length + 1;
        return {
          ...previous,
          [assignment.id]: [
            {
              id: `preview-local-${assignment.id}-${nextVersion}`,
              version: nextVersion,
              status: "submitted",
              text,
              grade: null,
              feedback: null,
              submittedAt: "Just now",
            },
            ...existing,
          ],
        };
      });
      setDrafts((previous) => ({ ...previous, [assignment.id]: "" }));
      setResult({ ok: true, message: "Preview submission added locally." });
      return;
    }

    const formData = new FormData();
    formData.set("assignmentId", assignment.id);
    formData.set("text", text);
    startTransition(async () => {
      const response = await submitAssignment(formData);
      setResult(response);
      if (response.ok) {
        setDrafts((previous) => ({ ...previous, [assignment.id]: "" }));
        router.refresh();
      }
    });
  };

  return (
    <div className="space-y-8">
      {preview && !data.enrolled && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/50 bg-accent-soft px-4 py-3 text-xs text-ink">
          <span>
            <strong>Sandbox Preview Mode:</strong> Viewing an enrolled student
            experience with sample data. Nothing here is saved.
          </span>
          <button
            type="button"
            onClick={() => setPreview(false)}
            className="font-semibold underline"
          >
            Exit preview
          </button>
        </div>
      )}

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

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="space-y-3 lg:col-span-4">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary-text">
              {preview ? "Preview Cohort" : "Enrolled Cohort"}
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-ink">
              {data.programme?.title ?? "Pre-University Coaching 2027"}
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {data.programme?.cohortLabel ?? "A-Level & School Leavers"}
            </p>
            <div className="mt-4 space-y-2">
              {modules.map((module) => (
                <button
                  key={module.id}
                  type="button"
                  onClick={() => setActiveModuleId(module.id)}
                  className={`w-full rounded-xl border p-3 text-left text-sm transition-colors ${
                    module.id === activeModule.id
                      ? "border-primary bg-primary text-white"
                      : "border-line bg-canvas text-ink hover:bg-canvas-muted"
                  }`}
                >
                  <p className="font-semibold">{module.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center gap-2 text-primary-text">
              <Award className="h-4 w-4" />
              <span className="font-mono text-xs font-semibold uppercase">
                Progress & Certificate
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              {completedModules} of {modules.length} modules have submissions.
              {data.certificate
                ? ` Certificate ${data.certificate.code} issued ${new Date(
                    data.certificate.issuedAt
                  ).toLocaleDateString("en-ZW")}.`
                : " Completion certificate unlocks after final mentor sign-off."}
            </p>
          </div>
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-secondary-text">
              <BookOpen className="h-4 w-4" />
              Lessons & Materials
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold text-ink">
              {activeModule.title}
            </h3>
            {activeModule.description && (
              <p className="mt-1 text-sm text-ink-muted">
                {activeModule.description}
              </p>
            )}
            {activeModule.lessons.length === 0 ? (
              <p className="mt-4 text-sm text-ink-muted">
                Lessons for this module are being prepared.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line">
                {activeModule.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <span className="flex items-center gap-2 text-ink">
                      <CheckCircle2 className="h-4 w-4 text-primary-text" />
                      {lesson.title}
                    </span>
                    <span className="font-mono text-xs text-primary-text">
                      Worksheet PDF
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {activeModule.assignments.length === 0 ? (
            <div className="rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted">
              No assignment has been published for this module yet.
            </div>
          ) : (
            activeModule.assignments.map((assignment) => (
              <AssignmentCard
                key={assignment.id}
                assignment={assignment}
                draft={drafts[assignment.id] ?? ""}
                onDraft={(value) =>
                  setDrafts((previous) => ({
                    ...previous,
                    [assignment.id]: value,
                  }))
                }
                onSubmit={() => submitFor(assignment)}
                pending={pending}
                disabled={!data.enrolled && !preview}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
