import type { Course } from "@/lib/courseStore";
import { Button } from "@/components/ui/button";

type Props = {
  course: Course;
  onReserve?: (id: number) => void;
  action?: React.ReactNode;
  alreadyReserved?: boolean;
};

export function CourseCard({ course, onReserve, action, alreadyReserved }: Props) {
  const soldOut = course.seats === 0;

  return (
    <article className="rounded-md border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-muted-foreground">Course #{course.id}</div>
          <h3 className="mt-0.5 text-base font-semibold">{course.name}</h3>
          <p className="text-sm text-muted-foreground">{course.instructor}</p>
        </div>
        <div className="text-right">
          <div className="text-xl font-semibold">{course.seats}</div>
          <div className="text-xs text-muted-foreground">of {course.totalSeats} left</div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
        {action}
        {onReserve && (
          <Button
            size="sm"
            onClick={() => onReserve(course.id)}
            disabled={soldOut || alreadyReserved}
          >
            {alreadyReserved ? "Reserved" : soldOut ? "Sold out" : "Reserve"}
          </Button>
        )}
      </div>
    </article>
  );
}
