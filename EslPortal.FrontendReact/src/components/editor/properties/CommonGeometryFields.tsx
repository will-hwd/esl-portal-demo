import type { LabelElement } from "../../../types/elements";
import { useEditorContext } from "../../../useEditorContext";

export function CommonGeometryFields({ element }: { element: LabelElement }) {
  const { updateElement } = useEditorContext();

  const patchNum = (key: keyof LabelElement, raw: string) => {
    const n = Number.parseFloat(raw);
    if (Number.isNaN(n)) return;
    updateElement(element.id, { [key]: n } as Partial<LabelElement>);
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      {(
        [
          ["x", element.x],
          ["y", element.y],
          ["width", element.width],
          ["height", element.height],
        ] as const
      ).map(([k, v]) => (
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
