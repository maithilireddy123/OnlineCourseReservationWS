import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSession } from "@/lib/session";
import { courseStore, useCourseStore, type Course } from "@/lib/courseStore";
import { CourseCard } from "@/components/CourseCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin dashboard" },
      { name: "description", content: "Manage courses, seats, and reservations." },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const session = useSession();
  const navigate = useNavigate();
  const courses = useCourseStore((s) => s.courses);
  const reservations = useCourseStore((s) => s.reservations);

  const [name, setName] = useState("");
  const [instructor, setInstructor] = useState("");
  const [seats, setSeats] = useState(5);

  useEffect(() => {
    if (session.kind !== "admin") navigate({ to: "/" });
  }, [session, navigate]);

  if (session.kind !== "admin") return null;

  const handleAdd = () => {
    if (!name.trim() || !instructor.trim() || seats < 1) {
      toast.error("Fill name, instructor, and seats");
      return;
    }
    const palette: Course["color"][] = ["warm", "cool", "card"];
    courseStore.addCourse({
      name: name.trim(),
      instructor: instructor.trim(),
      seats,
      color: palette[courses.length % palette.length],
    });
    toast.success(`Added ${name}`);
    setName("");
    setInstructor("");
    setSeats(5);
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Admin dashboard</h1>
        <p className="text-sm text-muted-foreground">Add courses, adjust seats, and review reservations.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-[1fr_1.4fr]">
        <section className="rounded-md border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Add course</h2>
          <div className="mt-4 space-y-3">
            <div>
              <Label htmlFor="cname">Name</Label>
              <Input id="cname" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="cinst">Instructor</Label>
              <Input
                id="cinst"
                value={instructor}
                onChange={(e) => setInstructor(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="cseats">Seats</Label>
              <Input
                id="cseats"
                type="number"
                min={1}
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
                className="mt-1"
              />
            </div>
            <Button onClick={handleAdd} className="w-full">
              Add course
            </Button>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold">Reservations ({reservations.length})</h3>
            <div className="mt-2 max-h-64 space-y-2 overflow-auto">
              {reservations.length === 0 && (
                <p className="rounded-md border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
                  No reservations yet.
                </p>
              )}
              {reservations.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">{r.studentName}</div>
                    <div className="truncate text-xs text-muted-foreground">
                      #{r.studentId} · {r.courseName}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => courseStore.cancel(r.id)}>
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold">All courses</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {courses.map((c) => (
              <CourseCard
                key={c.id}
                course={c}
                action={
                  <div className="mr-auto flex items-center gap-1">
                    <Button variant="outline" size="sm" onClick={() => courseStore.updateSeats(c.id, -1)}>
                      −
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => courseStore.updateSeats(c.id, 1)}>
                      +
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        courseStore.deleteCourse(c.id);
                        toast(`Removed ${c.name}`);
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                }
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
