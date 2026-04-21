import { Link, useNavigate } from "@tanstack/react-router";
import { useSession, sessionStore } from "@/lib/session";
import { Button } from "@/components/ui/button";

export function AppHeader() {
  const session = useSession();
  const navigate = useNavigate();

  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-semibold">
          Course Reservation
        </Link>

        <div className="flex items-center gap-3">
          {session.kind === "student" && (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {session.name} (#{session.id})
            </span>
          )}
          {session.kind === "admin" && (
            <span className="hidden text-sm text-muted-foreground sm:inline">Admin</span>
          )}
          {session.kind !== "guest" && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                sessionStore.signOut();
                navigate({ to: "/" });
              }}
            >
              Sign out
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
