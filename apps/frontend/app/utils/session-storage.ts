/**
 * Small JSON wrapper over sessionStorage for game credentials. Session scope
 * keeps a reload in the same tab inside the game while separate tabs can play
 * as different people.
 */
export function readSession<T>(key: string, isValid: (value: unknown) => value is T): T | null {
  if (!import.meta.client) return null;
  try {
    const raw = sessionStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return isValid(parsed) ? parsed : null;
  } catch (error) {
    console.warn(`Could not read "${key}" from sessionStorage.`, error);
    return null;
  }
}

export function writeSession(key: string, value: unknown): void {
  if (!import.meta.client) return;
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not write "${key}" to sessionStorage.`, error);
  }
}

export function hasStringFields<K extends string>(
  value: unknown,
  keys: readonly K[],
): value is Record<K, string> {
  if (!value || typeof value !== "object") return false;
  return keys.every((key) => typeof (value as Record<string, unknown>)[key] === "string");
}
