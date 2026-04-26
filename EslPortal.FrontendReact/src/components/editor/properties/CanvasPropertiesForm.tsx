import { useEditorContext } from "../../../useEditorContext";

export function CanvasPropertiesForm() {
  const { canvas, updateCanvas } = useEditorContext();

  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Width (px)
        <input
          type="number"
          min={40}
          max={2000}
          value={canvas.width}
          onChange={(e) =>
            updateCanvas({ width: Number.parseInt(e.target.value, 10) || 40 })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Height (px)
        <input
          type="number"
          min={40}
          max={2000}
          value={canvas.height}
          onChange={(e) =>
            updateCanvas({ height: Number.parseInt(e.target.value, 10) || 40 })
          }
          className="rounded border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-600 dark:bg-zinc-900"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-300">
        Background
        <input
          type="color"
          value={
            canvas.background.startsWith("#") && canvas.background.length === 7
              ? canvas.background
              : "#ffffff"
          }
          onChange={(e) => updateCanvas({ background: e.target.value })}
          className="h-9 w-full cursor-pointer rounded border border-zinc-300 dark:border-zinc-600"
        />
      </label>
    </div>
  );
}
