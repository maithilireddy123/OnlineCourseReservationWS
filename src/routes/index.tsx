import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sessionStore } from "@/lib/session";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Online Course Reservation" },
      {
        name: "description",
        content: "Login as student or admin to manage course reservations.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState("");
  const [studentName, setStudentName] = useState("");

  const enterAsStudent = () => {
    const id = studentId.trim();
    const name = studentName.trim();
    if (!id || !name) return;
    sessionStore.set({ kind: "student", id, name });
    navigate({ to: "/student" });
  };

  const enterAsAdmin = () => {
    sessionStore.set({ kind: "admin" });
    navigate({ to: "/admin" });
  };

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-semibold">Online Course Reservation</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Reserve a seat in your courses. No password required.
        </p>
      </header>

      <section className="rounded-md border border-border bg-card p-5">
        <h2 className="text-base font-semibold">Student login</h2>
        <div className="mt-4 space-y-3">
          <div>
            <Label htmlFor="sname">Name</Label>
            <Input
              id="sname"
              placeholder="Your name"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="sid">Student ID</Label>
            <Input
              id="sid"
              placeholder="e.g. 24CS1042"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="mt-1"
            />
          </div>
          <Button
            className="w-full"
            onClick={enterAsStudent}
            disabled={!studentId.trim() || !studentName.trim()}
          >
            Continue as student
          </Button>
        </div>
      </section>

      <div className="my-5 text-center text-xs uppercase tracking-wider text-muted-foreground">
        or
      </div>

      <Button variant="outline" className="w-full" onClick={enterAsAdmin}>
        Continue as admin
      </Button>
    </main>
  );
}
