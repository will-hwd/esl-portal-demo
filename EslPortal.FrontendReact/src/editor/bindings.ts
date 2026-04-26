import { flatten } from "../helpers";

/** Flat map: dot notation key → resolved primitive (for templates). */
export type AvailableBindings = Record<string, string | number | boolean>;

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Flattens nested JSON into dot-notation keys with leaf values only.
 */
export function flattenToBindings(root: unknown): AvailableBindings {
  const out: AvailableBindings = {};
  for (const { key, value } of flatten(root as Record<string, unknown>)) {
    if (value === null || value === undefined) continue;
    if (typeof value === "object") continue;
    out[key] = value as string | number | boolean;
  }
  return out;
}

/**
 * Resolves `{{ dot.path }}` placeholders using a flat bindings map.
 */
export function resolveBindings(
  template: string,
  bindings: AvailableBindings,
): string {
  return template.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, rawPath: string) => {
    const path = rawPath.trim();
    const v = bindings[path];
    if (v === undefined || v === null) return "";
    return String(v);
  });
}

/**
 * Reads a nested path from an object (for preview without flattening).
 */
export function getByPath(obj: unknown, dotPath: string): unknown {
  return dotPath.split(".").reduce<unknown>((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    if (isPlainObject(acc)) return acc[key];
    return undefined;
  }, obj);
}
