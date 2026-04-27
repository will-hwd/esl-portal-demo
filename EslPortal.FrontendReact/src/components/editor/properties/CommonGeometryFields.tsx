import type { LabelElement } from "../../../types/elements";
import { useEditorContext } from "../../../useEditorContext";

export function CommonGeometryFields({ element }: { element: LabelElement }) {
  const { updateElement, sendToBack, sendToFront } = useEditorContext();

  const patchNum = (key: keyof LabelElement, raw: string) => {
    const n = Number.parseFloat(raw);
    if (Number.isNaN(n)) return;
    updateElement(element.id, { [key]: n } as Partial<LabelElement>);
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <div className="col-span-2 flex gap-2 mt-2">
        <button
          onClick={sendToFront}
          className="flex-1 rounded bg-zinc-200 px-2 py-1 text-xs hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600"
        >
          Bring to Front
        </button>

        <button
          onClick={sendToBack}
          className="flex-1 rounded bg-zinc-200 px-2 py-1 text-xs hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600"
        >
          Send to Back
        </button>
      </div>
      {(
        [
          ["x", element.x],
          ["y", element.y],
          ["width", element.width],
          ["height", element.height],
        ] as const
      ).filter(r => r[1] != undefined).map(([k, v]) => ( // filter out undefined values i.e. width and height if Text element, text size controlled by fontSize and content
        <label
          key={k}
          className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300"
        >
          {k}
          <input
            type="number"
            value={v}
            onChange={(e) => patchNum(k, e.target.value)}
            className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
          />
        </label>
      ))}
      <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Rotation (°)
        <input
          type="number"
          value={Math.round(element.rotation)}
          onChange={(e) => patchNum("rotation", e.target.value)}
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
    </div>
  );
}
