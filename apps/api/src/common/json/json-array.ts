/**
 * SQLite (via Prisma 5) supports neither scalar-list nor `Json` columns, so
 * former `String[]` and `Json` fields are stored as `String` columns holding
 * JSON text. These helpers (de)serialize at the persistence boundary.
 */

function safeParse(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

/** Coerce a stored value (JSON string or already-parsed array) into string[]. */
export function toStringArray(value: unknown): string[] {
  const parsed = typeof value === 'string' ? safeParse(value) : value;
  if (Array.isArray(parsed)) {
    return parsed.filter((v): v is string => typeof v === 'string');
  }
  return [];
}

/** Serialize a string[] for storage in a JSON-text column. */
export function fromStringArray(value: readonly string[] | null | undefined): string {
  return JSON.stringify(value ?? []);
}

/** Serialize an arbitrary value for storage in a JSON-text column. */
export function serializeJson(value: unknown): string {
  return JSON.stringify(value ?? null);
}

/** Parse a JSON-text column back into a value (null on empty/invalid). */
export function parseJson<T = unknown>(value: string | null | undefined): T | null {
  if (value == null) return null;
  const parsed = safeParse(value);
  return (parsed === undefined ? null : (parsed as T));
}
