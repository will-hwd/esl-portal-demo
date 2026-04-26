import type { RectangleElement } from "../../../types/elements";
import { useEditorContext } from "../../../useEditorContext";

export function RectangleElementFields({
  element,
}: {
  element: RectangleElement;
}) {
  const { updateElement } = useEditorContext();

  return (
    <div className="flex flex-col gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-700">
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Fill
        <input
          type="color"
          value={
            element.fill.startsWith("#") && element.fill.length === 7
              ? element.fill
              : "#e5e7eb"
          }
          onChange={(e) =>
            updateElement(element.id, { fill: e.target.value })
          }
          className="h-9 w-full cursor-pointer rounded border border-zinc-300 dark:border-zinc-600"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Stroke (optional)
        <input
          type="text"
          value={element.stroke ?? ""}
          placeholder="#hex or empty"
          onChange={(e) =>
            updateElement(element.id, {
              stroke: e.target.value || undefined,
            })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Stroke width
        <input
          type="number"
          min={0}
          value={element.strokeWidth ?? 0}
          onChange={(e) =>
            updateElement(element.id, {
              strokeWidth: Number.parseInt(e.target.value, 10) || 0,
            })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
    </div>
  );
}
