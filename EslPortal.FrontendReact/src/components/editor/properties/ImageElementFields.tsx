import { useMemo } from "react";
import type { ImageElement } from "../../../types/elements";
import { flattenToBindings } from "../../../editor/bindings";
import { MOCK_ARTICLE } from "../../../editor/article";
import { useEditorContext } from "../../../useEditorContext";

const BINDING_KEYS = [
  "sku",
  "name",
  "price.current",
  "price.currency",
  "price.was",
  "product.imageUrl",
  "product.barcode",
  "dates.updated",
] as const;

const SYMBOLOGIES = ["CODE128", "EAN13", "QR", "DATAMATRIX"] as const;

export function ImageElementFields({ element }: { element: ImageElement }) {
  const { updateElement } = useEditorContext();
  const keys = useMemo(() => {
    const flat = flattenToBindings(MOCK_ARTICLE);
    return [...new Set([...BINDING_KEYS, ...Object.keys(flat)])].sort();
  }, []);

  return (
    <div className="flex flex-col gap-3 border-t border-zinc-200 pt-3 dark:border-zinc-700">
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Static URL (optional)
        <input
          type="url"
          value={element.src ?? ""}
          placeholder="https://…"
          onChange={(e) =>
            updateElement(element.id, {
              src: e.target.value || undefined,
            })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Binding key
        <select
          value={element.srcBindingKey ?? ""}
          onChange={(e) =>
            updateElement(element.id, {
              srcBindingKey: e.target.value || undefined,
            })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        >
          <option value="">— none —</option>
          {keys.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="flex flex-col gap-2 rounded border border-zinc-200 p-2 dark:border-zinc-700">
        <legend className="px-1 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
          Image type
        </legend>
        <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-200">
          <input
            type="radio"
            name={`img-type-${element.id}`}
            checked={element.imageType === "normal"}
            onChange={() =>
              updateElement(element.id, { imageType: "normal" })
            }
          />
          Normal
        </label>
        <label className="flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-200">
          <input
            type="radio"
            name={`img-type-${element.id}`}
            checked={element.imageType === "barcode"}
            onChange={() =>
              updateElement(element.id, {
                imageType: "barcode",
                barcodeType: element.barcodeType ?? "CODE128",
              })
            }
          />
          Barcode
        </label>
      </fieldset>
      {element.imageType === "barcode" ? (
        <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
          Symbology
          <select
            value={element.barcodeType ?? "CODE128"}
            onChange={(e) =>
              updateElement(element.id, { barcodeType: e.target.value })
            }
            className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          >
            {SYMBOLOGIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      ) : null}
    </div>
  );
}
