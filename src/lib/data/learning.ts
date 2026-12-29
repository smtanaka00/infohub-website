import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LearningSubmission {
  id: string;
  version: number;
  status: string;
  text: string | null;
  grade: string | null;
  feedback: string | null;
  submittedAt: string;
}

export interface LearningAssignment {
  id: string;
  title: string;
  instructions: string;
  dueAt: string;
  submissions: LearningSubmission[];
}

export interface LearningLesson {
  id: string;
  title: string;
  content: string | null;
}

export interface LearningModule {
  id: string;
  title: string;
  description: string | null;
  lessons: LearningLesson[];
  assignments: LearningAssignment[];
}

export interface LearningProgramme {
  slug: string;
  title: string;
  cohortLabel: string;
}

export interface LearningData {
  enrolled: boolean;
  programme: LearningProgramme | null;
  modules: LearningModule[];
  certificate: { code: string; issuedAt: string } | null;
}

export const EMPTY_LEARNING: LearningData = {
  enrolled: false,
  programme: null,
  modules: [],
  certificate: null,
};

/**
 * Reads the active paid enrolment, published modules/lessons/assignments and
 * the student's own submission history. Every query is RLS-gated.
 */
export async function getLearningData(studentId: string): Promise<LearningData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return EMPTY_LEARNING;

  const { data: enrolment } = await supabase
    .from("mentorship_enrollments")
    .select(
      "id, programme_id, status, payment_verified, programme:mentorship_programmes(slug, title, cohort_label)"
    )
    .eq("student_id", studentId)
    .eq("status", "active")
    .eq("payment_verified", true)
    .limit(1)
    .maybeSingle();

  if (!enrolment) return EMPTY_LEARNING;

  const programmeRaw = enrolment.programme as unknown;
  const programmeRow = (Array.isArray(programmeRaw)
    ? programmeRaw[0]
    : programmeRaw) as
    | { slug: string; title: string; cohort_label: string }
    | null;

  const [{ data: moduleRows }, { data: submissionRows }, { data: certificate }] =
    await Promise.all([
      supabase
        .from("lms_modules")
        .select(
          "id, title, description, sort_order, lms_lessons(id, title, content_markdown, sort_order), lms_assignments(id, title, instructions, due_at)"
        )
        .eq("programme_id", enrolment.programme_id)
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("lms_submissions")
        .select(
          "id, assignment_id, version_number, typed_response, status, grade, mentor_feedback, submitted_at"
        )
        .eq("student_id", studentId)
        .order("version_number", { ascending: false }),
      supabase
        .from("lms_certificates")
        .select("certificate_code, issued_at")
        .eq("student_id", studentId)
        .maybeSingle(),
    ]);

  const submissionsByAssignment = new Map<string, LearningSubmission[]>();
  for (const row of (submissionRows ?? []) as Array<Record<string, unknown>>) {
    const assignmentId = String(row.assignment_id);
    if (!submissionsByAssignment.has(assignmentId)) {
      submissionsByAssignment.set(assignmentId, []);
    }
    submissionsByAssignment.get(assignmentId)!.push({
      id: String(row.id),
      version: Number(row.version_number),
      status: String(row.status),
      text: (row.typed_response as string | null) ?? null,
      grade: (row.grade as string | null) ?? null,
      feedback: (row.mentor_feedback as string | null) ?? null,
      submittedAt: String(row.submitted_at),
    });
  }

  const modules = ((moduleRows ?? []) as Array<Record<string, unknown>>).map(
    (row) => {
      const lessons = ((row.lms_lessons ?? []) as Array<Record<string, unknown>>)
        .map((lesson) => ({
          id: String(lesson.id),
          title: String(lesson.title),
          content: (lesson.content_markdown as string | null) ?? null,
        }))
        .sort((a, b) => a.title.localeCompare(b.title));
      const assignments = (
        (row.lms_assignments ?? []) as Array<Record<string, unknown>>
      )
        .map((assignment) => ({
          id: String(assignment.id),
          title: String(assignment.title),
          instructions: String(assignment.instructions ?? ""),
          dueAt: String(assignment.due_at),
          submissions:
            submissionsByAssignment.get(String(assignment.id)) ?? [],
        }))
        .sort(
          (a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
        );

      return {
        id: String(row.id),
        title: String(row.title),
        description: (row.description as string | null) ?? null,
        lessons,
        assignments,
      } satisfies LearningModule;
    }
  );

  return {
    enrolled: true,
    programme: programmeRow
      ? {
          slug: programmeRow.slug,
          title: programmeRow.title,
          cohortLabel: programmeRow.cohort_label,
        }
      : null,
    modules,
    certificate: certificate
      ? {
          code: String(certificate.certificate_code),
          issuedAt: String(certificate.issued_at),
        }
      : null,
  };
}
