import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { KonvaLabelRenderer } from "../../renderer";
import { useEditorContext } from "../../useEditorContext";
import { EditorToolbar } from "./EditorToolbar";
import { ElementPalette } from "./ElementPalette";
import { PropertiesPanel } from "./PropertiesPanel";

export function EditorPage() {
  const {
    elements,
    canvas,
    selectedElementIds,
    bindings,
    paletteTool,
    viewport,
    selectElements,
    updateElement,
    updateElementsGeometry,
    addElementAt,
    setViewport,
    onPalettePointerCanvas,
    deleteSelected,
    moveSelectedBy,
    copySelection,
    pasteClipboard,
    undo,
    redo,
    commitHistoryOnly
  } = useEditorContext();

  const hostRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: 640, h: 480 });

  useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (!cr) return;
      setStageSize({
        w: Math.max(200, Math.floor(cr.width)),
        h: Math.max(200, Math.floor(cr.height)),
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onElementDragCommit = useCallback(
    (id: string, x: number, y: number) => {
      const el = elements.find((e) => e.id === id);
      if (!el) return;
      updateElement(
        id,
        { x, y, width: el.width, height: el.height, rotation: el.rotation },
        true,
      );
    },
    [elements, updateElement],
  );

  const arrowBurst = useRef(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
        return;
      }
      if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) {
        e.preventDefault();
        redo();
        return;
      }
      if (mod && e.key.toLowerCase() === "c") {
        e.preventDefault();
        copySelection();
        return;
      }
      if (mod && e.key.toLowerCase() === "v") {
        e.preventDefault();
        pasteClipboard();
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
        return;
      }

      const step = e.shiftKey ? 10 : 1;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!arrowBurst.current) {
          commitHistoryOnly();
          arrowBurst.current = true;
        }
        moveSelectedBy(-step, 0);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (!arrowBurst.current) {
          commitHistoryOnly();
          arrowBurst.current = true;
        }
        moveSelectedBy(step, 0);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (!arrowBurst.current) {
          commitHistoryOnly();
          arrowBurst.current = true;
        }
        moveSelectedBy(0, -step);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (!arrowBurst.current) {
          commitHistoryOnly();
          arrowBurst.current = true;
        }
        moveSelectedBy(0, step);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown"
      ) {
        arrowBurst.current = false;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [
    commitHistoryOnly,
    copySelection,
    deleteSelected,
    moveSelectedBy,
    pasteClipboard,
    redo,
    undo,
  ]);

  return (
    <div className="flex h-[min(100svh,900px)] w-full flex-col self-stretch overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 text-left shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <EditorToolbar />
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(11rem,14rem)_1fr_minmax(16rem,18rem)]">
        <ElementPalette />
        <div
          ref={hostRef}
          className="relative min-h-0 min-w-0 bg-zinc-100 dark:bg-zinc-950"
        >
          <KonvaLabelRenderer
            elements={elements}
            canvas={canvas}
            selectedElementIds={selectedElementIds}
            bindings={bindings}
            paletteTool={paletteTool}
            viewport={viewport}
            stageWidth={stageSize.w}
            stageHeight={stageSize.h}
            onSelectElements={selectElements}
            onElementDragCommit={onElementDragCommit}
            onElementsTransformCommit={(u) =>
              updateElementsGeometry(u, true)
            }
            onViewportChange={setViewport}
            onDropFromPalette={addElementAt}
            onPalettePointerCanvas={onPalettePointerCanvas}
          />
        </div>
        <PropertiesPanel />
      </div>
    </div>
  );
}
