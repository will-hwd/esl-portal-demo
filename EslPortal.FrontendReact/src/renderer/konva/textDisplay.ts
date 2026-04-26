import type { TextElement } from "../../types/elements";
import type { AvailableBindings } from "../../editor/bindings";
import { resolveBindings } from "../../editor/bindings";

export function getResolvedText(
  el: TextElement,
  bindings: AvailableBindings,
): string {
  return resolveBindings(el.content, bindings);
}

export function getTextFill(
  el: TextElement,
  _resolved: string,
  bindings: AvailableBindings,
): string {
  const cf = el.conditionalFormatting;
  if (el.dataType === "price" && cf?.highlightNegativePrice) {
    const raw = bindings["price.current"];
    if (typeof raw === "number" && raw < 0) return cf.negativeColor;
    const n = Number(String(raw).replace(",", "."));
    if (!Number.isNaN(n) && n < 0) return cf.negativeColor;
  }
  return "#111827";
}
