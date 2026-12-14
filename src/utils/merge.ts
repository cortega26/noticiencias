const BLOCKED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Shallow-safe recursive merge for plain config/metadata objects.
 * Mirrors lodash.merge semantics needed by configBuilder and Metadata:
 * - ignores `undefined` source properties so defaults are preserved
 * - recursively merges nested plain objects
 * - overwrites arrays and primitives
 * - blocks prototype-pollution keys
 */
export function deepMerge<T extends object>(
  target: T,
  ...sources: Array<object | undefined | null>
): T {
  const result: Record<string, unknown> = { ...(target as Record<string, unknown>) };

  for (const source of sources) {
    if (!isPlainObject(source)) continue;
    for (const [key, value] of Object.entries(source)) {
      if (BLOCKED_KEYS.has(key) || value === undefined) continue;
      const existing = result[key];
      if (isPlainObject(existing) && isPlainObject(value)) {
        result[key] = deepMerge(existing, value);
      } else {
        result[key] = value;
      }
    }
  }

  return result as T;
}
