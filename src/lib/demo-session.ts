import { getAttendantById, type DemoSession } from "@/lib/monitoria";

const STORAGE_KEY = "sunne.monitoria.demo.session";

export function loadDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { role?: unknown; attendantId?: unknown };

    if (parsed.role === "atendente" && typeof parsed.attendantId === "string") {
      return getAttendantById(parsed.attendantId)
        ? { role: "atendente", attendantId: parsed.attendantId }
        : null;
    }
    if (parsed.role === "supervisor" || parsed.role === "administrador") {
      return { role: parsed.role };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveDemoSession(session: DemoSession) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearDemoSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
