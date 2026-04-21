import { useSyncExternalStore } from "react";

export type Session =
  | { kind: "guest" }
  | { kind: "student"; id: string; name: string }
  | { kind: "admin" };

let session: Session = { kind: "guest" };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

export const sessionStore = {
  get: () => session,
  set(next: Session) {
    session = next;
    emit();
  },
  signOut() {
    session = { kind: "guest" };
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useSession(): Session {
  return useSyncExternalStore(
    sessionStore.subscribe,
    () => session,
    () => ({ kind: "guest" }) as Session,
  );
}
