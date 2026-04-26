import { useMemo } from "react";
import { useEditorContext } from "../../useEditorContext";
import { CanvasPropertiesForm } from "./properties/CanvasPropertiesForm";
import { CommonGeometryFields } from "./properties/CommonGeometryFields";
import { ImageElementFields } from "./properties/ImageElementFields";
import { RectangleElementFields } from "./properties/RectangleElementFields";
import { TextElementFields } from "./properties/TextElementFields";

export function PropertiesPanel() {
  const { elements, selectedElementIds } = useEditorContext();

  const selected = useMemo(() => {
    if (selectedElementIds.length !== 1) return null;
    return elements.find((e) => e.id === selectedElementIds[0]) ?? null;
  }, [elements, selectedElementIds]);

  const multi = selectedElementIds.length > 1;

  return (
    <aside className="flex w-72 min-w-[16rem] flex-col gap-3 overflow-y-auto border-l border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
        Properties
      </h2>
      {multi ? (
        <>
          <p className="text-xs text-zinc-500">
            {selectedElementIds.length} elements selected. Select a single
            element to edit type-specific properties.
          </p>
          <CanvasPropertiesForm />
        </>
      ) : !selected ? (
        <>
          <p className="text-xs text-zinc-500">Canvas (no selection)</p>
          <CanvasPropertiesForm />
        </>
      ) : (
        <>
          <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
            {selected.type} ·{" "}
            <span className="font-mono text-[11px] text-zinc-400">
              {selected.id.slice(0, 8)}…
            </span>
          </p>
          <CommonGeometryFields element={selected} />
          {selected.type === "text" ? (
            <TextElementFields element={selected} />
          ) : null}
          {selected.type === "image" ? (
            <ImageElementFields element={selected} />
          ) : null}
          {selected.type === "rectangle" ? (
            <RectangleElementFields element={selected} />
          ) : null}
        </>
      )}
    </aside>
  );
}
