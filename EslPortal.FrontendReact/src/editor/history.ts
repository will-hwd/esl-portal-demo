import type { LabelElement } from "../types/elements";

export interface EditorHistorySnapshot {
  elements: LabelElement[];
}

const MAX_PAST = 80;

export function pushPast(
  past: EditorHistorySnapshot[],
  snapshot: EditorHistorySnapshot,
): EditorHistorySnapshot[] {
  const next = [...past, snapshot];
  if (next.length > MAX_PAST) next.splice(0, next.length - MAX_PAST);
  return next;
}
