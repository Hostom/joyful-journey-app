import { useSyncExternalStore } from "react";

const key = "fenomeno:imoveis-favoritos";
let memory = "[]";
function snapshot() {
  try {
    return localStorage.getItem(key) ?? memory;
  } catch {
    return memory;
  }
}
function read(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(key, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(key, listener);
  };
}
export function usePropertyFavorites() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  function toggle(code: string) {
    const current = read(snapshot());
    memory = JSON.stringify(
      current.includes(code) ? current.filter((v) => v !== code) : [...current, code],
    );
    try {
      localStorage.setItem(key, memory);
    } catch {
      /* Keep favorites for this visit. */
    }
    window.dispatchEvent(new Event(key));
  }
  return { favorites: read(raw), toggle };
}
