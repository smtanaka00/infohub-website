import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface LinkedStudent {
  studentId: string;
  fullName: string;
  city: string | null;
  province: string | null;
  relationship: string;
  canViewBookings: boolean;
  canViewProgress: boolean;
}

export interface ParentBooking {
  id: string;
  studentId: string;
  studentName: string;
  tutorName: string;
  subject: string;
  status: string;
  scheduledStart: string;
  slotLabel: string | null;
  attendanceStatus: string | null;
  completionConfirmed: boolean;
}

export interface ParentLinkRequestView {
  id: string;
  studentEmail: string;
  relationship: string;
  status: string;
  adminNotes: string | null;
  createdAt: string;
}

export interface ParentData {
  students: LinkedStudent[];
  bookings: ParentBooking[];
  rewardsByStudent: Array<{ studentId: string; studentName: string; points: number }>;
  linkRequests: ParentLinkRequestView[];
}

export async function getParentData(parentId: string): Promise<ParentData> {
  const supabase = await createSupabaseServerClient();
  if (!supabase)
    return {
      students: [],
      bookings: [],
      rewardsByStudent: [],
      linkRequests: [],
    };

  const { data: linked } = await supabase
    .from("parent_linked_students")
    .select(
      "student_id, full_name, city_town, province, relationship, can_view_bookings, can_view_progress"
    )
    .eq("parent_id", parentId);

  const students = ((linked ?? []) as Array<Record<string, unknown>>).map(
    (row) => ({
      studentId: String(row.student_id),
      fullName: String(row.full_name),
      city: (row.city_town as string | null) ?? null,
      province: (row.province as string | null) ?? null,
      relationship: String(row.relationship),
      canViewBookings: row.can_view_bookings !== false,
      canViewProgress: row.can_view_progress !== false,
    })
  );

  const { data: requestRows } = await supabase
    .from("parent_link_requests")
    .select("id, student_email, relationship, status, admin_notes, created_at")
    .eq("parent_id", parentId)
    .order("created_at", { ascending: false });

  const linkRequests = ((requestRows ?? []) as Array<Record<string, unknown>>).map(
    (row) => ({
      id: String(row.id),
      studentEmail: String(row.student_email),
      relationship: String(row.relationship),
      status: String(row.status),
      adminNotes: (row.admin_notes as string | null) ?? null,
      createdAt: String(row.created_at),
    })
  );

  if (students.length === 0) {
    return { students, bookings: [], rewardsByStudent: [], linkRequests };
  }

  const studentIds = students.map((student) => student.studentId);
  const nameByStudent = new Map(
    students.map((student) => [student.studentId, student.fullName])
  );

  const [{ data: bookingRows }, { data: rewardRows }] = await Promise.all([
    supabase
      .from("lesson_bookings")
      .select(
        "id, student_id, subject, status, scheduled_start, slot_label, tutor_id"
      )
      .in("student_id", studentIds)
      .order("scheduled_start", { ascending: false }),
    supabase
      .from("reward_transactions")
      .select("student_id, points_delta")
      .in("student_id", studentIds),
  ]);

  const bookings = (bookingRows ?? []) as Array<Record<string, unknown>>;
  const bookingIds = bookings.map((row) => String(row.id));
  const tutorIds = Array.from(
    new Set(bookings.map((row) => String(row.tutor_id)))
  );

  const [{ data: attendanceRows }, { data: tutorRows }] = await Promise.all([
    bookingIds.length
      ? supabase
          .from("lesson_attendance")
          .select(
            "booking_id, attendance_status, completion_confirmed"
          )
          .in("booking_id", bookingIds)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
    tutorIds.length
      ? supabase
          .from("tutor_directory")
          .select("id, full_name")
          .in("id", tutorIds)
      : Promise.resolve({ data: [] as Array<Record<string, unknown>> }),
  ]);

  const attendanceByBooking = new Map(
    ((attendanceRows ?? []) as Array<Record<string, unknown>>).map((row) => [
      String(row.booking_id),
      row,
    ])
  );
  const tutorNameById = new Map(
    ((tutorRows ?? []) as Array<Record<string, unknown>>).map((row) => [
      String(row.id),
      String(row.full_name),
    ])
  );

  const pointsByStudent = new Map<string, number>();
  for (const row of (rewardRows ?? []) as Array<Record<string, unknown>>) {
    const studentId = String(row.student_id);
    pointsByStudent.set(
      studentId,
      (pointsByStudent.get(studentId) ?? 0) + Number(row.points_delta ?? 0)
    );
  }

  return {
    students,
    bookings: bookings.map((row) => {
      const attendance = attendanceByBooking.get(String(row.id));
      return {
        id: String(row.id),
        studentId: String(row.student_id),
        studentName: nameByStudent.get(String(row.student_id)) ?? "Student",
        tutorName:
          tutorNameById.get(String(row.tutor_id)) ?? "Info Hub Tutor",
        subject: String(row.subject),
        status: String(row.status),
        scheduledStart: String(row.scheduled_start),
        slotLabel: (row.slot_label as string | null) ?? null,
        attendanceStatus:
          (attendance?.attendance_status as string | null) ?? null,
        completionConfirmed: attendance?.completion_confirmed === true,
      };
    }),
    rewardsByStudent: students.map((student) => ({
      studentId: student.studentId,
      studentName: student.fullName,
      points: pointsByStudent.get(student.studentId) ?? 0,
    })),
    linkRequests,
  };
}
