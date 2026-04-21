import { useSyncExternalStore } from "react";

export type Course = {
  id: number;
  name: string;
  seats: number;
  totalSeats: number;
  instructor: string;
  color: "warm" | "cool" | "card";
};

export type Reservation = {
  id: string;
  studentId: string;
  studentName: string;
  courseId: number;
  courseName: string;
  reservedAt: number;
};

type State = {
  courses: Course[];
  reservations: Reservation[];
};

const initial: State = {
  courses: [
    { id: 1, name: "Data Structures & Algorithms", seats: 3, totalSeats: 5, instructor: "Dr. Mehra", color: "cool" },
    { id: 2, name: "Operating Systems", seats: 1, totalSeats: 4, instructor: "Prof. Iyer", color: "warm" },
    { id: 3, name: "Web Development", seats: 6, totalSeats: 8, instructor: "Ms. Khan", color: "card" },
    { id: 4, name: "Machine Learning", seats: 0, totalSeats: 6, instructor: "Dr. Banerjee", color: "cool" },
  ],
  reservations: [],
};

let state: State = initial;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function setState(updater: (s: State) => State) {
  state = updater(state);
  emit();
}

export const courseStore = {
  getState: () => state,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  reserve(student: { id: string; name: string }, courseId: number): { ok: boolean; message: string } {
    const course = state.courses.find((c) => c.id === courseId);
    if (!course) return { ok: false, message: "Course not found" };
    if (course.seats <= 0) return { ok: false, message: "No seats available" };
    const duplicate = state.reservations.find(
      (r) => r.studentId === student.id && r.courseId === courseId,
    );
    if (duplicate) return { ok: false, message: "You already reserved this course" };

    setState((s) => ({
      courses: s.courses.map((c) => (c.id === courseId ? { ...c, seats: c.seats - 1 } : c)),
      reservations: [
        ...s.reservations,
        {
          id: crypto.randomUUID(),
          studentId: student.id,
          studentName: student.name,
          courseId,
          courseName: course.name,
          reservedAt: Date.now(),
        },
      ],
    }));
    return { ok: true, message: `Seat reserved in ${course.name}` };
  },
  cancel(reservationId: string) {
    const res = state.reservations.find((r) => r.id === reservationId);
    if (!res) return;
    setState((s) => ({
      courses: s.courses.map((c) => (c.id === res.courseId ? { ...c, seats: c.seats + 1 } : c)),
      reservations: s.reservations.filter((r) => r.id !== reservationId),
    }));
  },
  addCourse(course: Omit<Course, "id" | "totalSeats"> & { totalSeats?: number }) {
    setState((s) => {
      const id = Math.max(0, ...s.courses.map((c) => c.id)) + 1;
      const total = course.totalSeats ?? course.seats;
      return { ...s, courses: [...s.courses, { ...course, id, totalSeats: total }] };
    });
  },
  deleteCourse(id: number) {
    setState((s) => ({
      courses: s.courses.filter((c) => c.id !== id),
      reservations: s.reservations.filter((r) => r.courseId !== id),
    }));
  },
  updateSeats(id: number, delta: number) {
    setState((s) => ({
      ...s,
      courses: s.courses.map((c) =>
        c.id === id
          ? { ...c, seats: Math.max(0, c.seats + delta), totalSeats: Math.max(c.totalSeats, c.seats + delta) }
          : c,
      ),
    }));
  },
};

export function useCourseStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    courseStore.subscribe,
    () => selector(state),
    () => selector(initial),
  );
}
