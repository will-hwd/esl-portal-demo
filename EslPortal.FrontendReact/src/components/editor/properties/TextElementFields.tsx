import type { TextElement } from "../../../types/elements";
import { useEditorContext } from "../../../useEditorContext";

export function TextElementFields({ element }: { element: TextElement }) {
  const { updateElement } = useEditorContext();
  const cf = element.conditionalFormatting;

  return (
    <div className="flex flex-col gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-700">
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Font size
        <input
          type="number"
          min={0}
          value={element.fontSize ?? 0}
          onChange={(e) =>
            updateElement(element.id, {
              fontSize: Number.parseInt(e.target.value, 10) || 0,
            })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Content / template
        <textarea
          rows={3}
          value={element.content}
          onChange={(e) =>
            updateElement(element.id, { content: e.target.value })
          }
          className="resize-y rounded border border-zinc-300 bg-white px-2 py-1 font-mono text-xs dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Data type
        <select
          value={element.dataType}
          onChange={(e) =>
            updateElement(element.id, {
              dataType: e.target.value as TextElement["dataType"],
            })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        >
          <option value="text">text</option>
          <option value="price">price</option>
          <option value="date">date</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Format hint
        <input
          type="text"
          value={element.format ?? ""}
          placeholder="e.g. 0.00"
          onChange={(e) =>
            updateElement(element.id, { format: e.target.value || undefined })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <fieldset className="rounded border border-zinc-200 p-2 dark:border-zinc-700">
        <legend className="px-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
          Conditional formatting
        </legend>
        <label className="mt-1 flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-200">
          <input
            type="checkbox"
            checked={Boolean(cf?.highlightNegativePrice)}
            onChange={(e) =>
              updateElement(element.id, {
                conditionalFormatting: {
                  highlightNegativePrice: e.target.checked,
                  negativeColor: cf?.negativeColor ?? "#dc2626",
                },
              })
            }
          />
          Highlight negative price
        </label>
        <label className="mt-2 flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          Negative color
          <input
            type="color"
            value={cf?.negativeColor ?? "#dc2626"}
            disabled={!cf?.highlightNegativePrice}
            onChange={(e) =>
              updateElement(element.id, {
                conditionalFormatting: {
                  highlightNegativePrice: Boolean(cf?.highlightNegativePrice),
                  negativeColor: e.target.value,
                },
              })
            }
            className="h-8 w-full cursor-pointer rounded border border-zinc-300 disabled:opacity-40 dark:border-zinc-600"
          />
        </label>
      </fieldset>
    </div>
  );
}
