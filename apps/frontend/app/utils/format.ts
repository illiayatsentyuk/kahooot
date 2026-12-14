const scoreFormatter = new Intl.NumberFormat("uk-UA");

/** Formats a score with locale digit grouping, e.g. 3812 → "3 812". */
export function formatScore(value: number): string {
  return scoreFormatter.format(value);
}

/** Formats a room PIN in groups of three digits, e.g. "482915" → "482 915". */
export function formatPin(pin: string): string {
  return pin.replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ");
}

/** Returns up to two uppercase initials, e.g. "Олена Коваленко" → "ОК". */
export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
