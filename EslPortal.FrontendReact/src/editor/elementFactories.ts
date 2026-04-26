import type { ElementType, LabelElement } from "../types/elements";
import { newElementId } from "./ids";

export function createDefaultElement(
  type: ElementType,
  at: { x: number; y: number },
): LabelElement {
  const id = newElementId();
  switch (type) {
    case "text":
      return {
        id,
        type: "text",
        x: at.x,
        y: at.y,
        width: 160,
        height: 36,
        rotation: 0,
        content: "{{price.current}} {{price.currency}}",
        dataType: "price",
        format: "0.00",
        conditionalFormatting: {
          highlightNegativePrice: false,
          negativeColor: "#dc2626",
        },
      };
    case "rectangle":
      return {
        id,
        type: "rectangle",
        x: at.x,
        y: at.y,
        width: 120,
        height: 80,
        rotation: 0,
        fill: "#e5e7eb",
        stroke: "#9ca3af",
        strokeWidth: 1,
      };
    case "image":
      return {
        id,
        type: "image",
        x: at.x,
        y: at.y,
        width: 100,
        height: 100,
        rotation: 0,
        src: undefined,
        srcBindingKey: "product.imageUrl",
        imageType: "normal",
      };
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

export function cloneElement(el: LabelElement, newId: string): LabelElement {
  return { ...el, id: newId };
}
