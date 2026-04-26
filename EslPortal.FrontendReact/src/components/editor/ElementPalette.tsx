import type { ElementType } from "../../types/elements";
import { useEditorContext } from "../../useEditorContext";

const ITEMS: { type: ElementType; label: string; hint: string }[] = [
  { type: "text", label: "Text", hint: "Drag onto canvas" },
  { type: "rectangle", label: "Rectangle", hint: "Drag onto canvas" },
  { type: "image", label: "Image", hint: "Drag onto canvas" },
];

export function ElementPalette() {
  const { paletteTool, setPaletteTool } = useEditorContext();

  return (
    <aside className="flex flex-col gap-2 border-r border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Elements
      </h2>
      <p className="text-xs text-zinc-500">
        Press and drag an element onto the label canvas.
      </p>
      <ul className="flex flex-col gap-2">
        {ITEMS.map((item) => {
          const active = paletteTool === item.type;
          return (
            <li key={item.type}>
              <div
                onPointerDown={(e) => {
                  //e.preventDefault(); - this breaks Stag onMouseMove event
                  setPaletteTool(item.type);
                }}
                className={[
                  "select-none w-full rounded-lg border px-3 py-2 text-left text-sm font-medium transition",
                  active
                    ? "cursor-grabbing border-indigo-500 bg-indigo-50 text-indigo-900 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-100"
                    : "cursor-grab border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600",
                ].join(" ")}
              >
                <span className="block">{item.label}</span>
                <span className="mt-0.5 block text-xs font-normal text-zinc-500">
                  {item.hint}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
