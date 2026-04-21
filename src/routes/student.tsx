import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/session";
import { courseStore, useCourseStore } from "@/lib/courseStore";
import { CourseCard } from "@/components/CourseCard";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/student")({
  head: () => ({
    meta: [
      { title: "Student dashboard" },
      { name: "description", content: "Browse and reserve available courses." },
    ],
  }),
  component: StudentPage,
});

function StudentPage() {
  const session = useSession();
  const navigate = useNavigate();
  const courses = useCourseStore((s) => s.courses);
  const reservations = useCourseStore((s) => s.reservations);

  useEffect(() => {
    if (session.kind !== "student") navigate({ to: "/" });
  }, [session, navigate]);

  if (session.kind !== "student") return null;

  const myReservations = reservations.filter((r) => r.studentId === session.id);

  const handleReserve = (courseId: number) => {
    const result = courseStore.reserve({ id: session.id, name: session.name }, courseId);
    if (result.ok) toast.success(result.message);
    else toast.error(result.message);
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Welcome, {session.name}</h1>
        <p className="text-sm text-muted-foreground">Pick a course and reserve a seat.</p>
      </header>

      {myReservations.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-base font-semibold">Your reservations</h2>
          <div className="space-y-2">
            {myReservations.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3"
              >
                <div>
                  <div className="text-sm font-medium">{r.courseName}</div>
                  <div className="text-xs text-muted-foreground">
                    Course #{r.courseId} · {new Date(r.reservedAt).toLocaleDateString()}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    courseStore.cancel(r.id);
                    toast("Reservation cancelled");
                  }}
                >
                  Cancel
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-base font-semibold">Available courses</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {courses.map((c) => (
            <CourseCard
              key={c.id}
              course={c}
              onReserve={handleReserve}
              alreadyReserved={myReservations.some((r) => r.courseId === c.id)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
