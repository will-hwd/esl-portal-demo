/** Deep flatten to `{ key: dotPath, value }` pairs (leaves only). */
export function flatten(
  obj: Record<string, unknown>,
  prefix = "",
): { key: string; value: unknown }[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      return flatten(v as Record<string, unknown>, path);
    }
    return [{ key: path, value: v }];
  });
}
