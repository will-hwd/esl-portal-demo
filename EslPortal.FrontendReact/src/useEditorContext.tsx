/* eslint-disable react-refresh/only-export-components -- central store: provider + hook */
import { createContext, useCallback,  useContext,  useEffect,  useMemo,  useRef, useState,  type ReactNode, } from "react";
import type { ElementType, LabelElement } from "./types/elements";
import { MOCK_ARTICLE } from "./editor/article";
import {  flattenToBindings,  type AvailableBindings,} from "./editor/bindings";
import { cloneElement, createDefaultElement } from "./editor/elementFactories";
import { pushPast, type EditorHistorySnapshot } from "./editor/history";
import { newElementId } from "./editor/ids";
import type { ViewportModel } from "./renderer/types";

export interface CanvasSettings {
  width: number;
  height: number;
  background: string;
}

export type DropEventDetail = {
  tool: ElementType;
  x: number;
  y: number;
};

const EditorContext = createContext<ReturnType<typeof useEditorContextValue> | null>(null);

export function useEditorContext() {
  const ctx = useContext(EditorContext);
  if (!ctx) {
    throw new Error("useEditorContext must be used within EditorContextProvider");
  }
  return ctx;
}

export function EditorContextProvider({ children }: { children: ReactNode }) {
  const value = useEditorContextValue();
  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}

function useEditorContextValue() {
  

  // move position debugging
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      setMouse({
        x: e.clientX,
        y: e.clientY,
      });
    };

    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // elements
  const [elements, setElements] = useState<LabelElement[]>([]); // 
  const elementsRef = useRef(elements);

  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);

  const [canvas, setCanvas] = useState<CanvasSettings>({
    width: 400,
    height: 280,
    background: "#ffffff",
  });

  const [viewport, setViewportState] = useState<ViewportModel>({
    scale: 1,
    panX: 40,
    panY: 32,
  });

  const [paletteTool, setPaletteTool] = useState<ElementType | null>(null);
  const [past, setPast] = useState<EditorHistorySnapshot[]>([]);
  const [future, setFuture] = useState<EditorHistorySnapshot[]>([]);

  
  const pastRef = useRef(past);
  const futureRef = useRef(future);
  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);
  useEffect(() => {
    pastRef.current = past;
  }, [past]);
  useEffect(() => {
    futureRef.current = future;
  }, [future]);

  const clipboardRef = useRef<LabelElement[] | null>(null);

  const bindings = useMemo(() => flattenToBindings(MOCK_ARTICLE), []);

  const snapshot = useCallback(
    (): EditorHistorySnapshot => ({ elements: elementsRef.current }),
    [],
  );

  const applyElements = useCallback(
    (next: LabelElement[], recordHistory: boolean) => {
      if (recordHistory) {
        setPast((p) => pushPast(p, snapshot()));
        setFuture([]);
      }
      setElements(next);
    },
    [snapshot],
  );

  const selectElements = useCallback((ids: string[], additive: boolean) => {
    if (!additive) {
      setSelectedElementIds(ids);
      return;
    }
    setSelectedElementIds((prev) => {
      const set = new Set(prev);
      for (const id of ids) set.add(id);
      return [...set];
    });
  }, []);

  const updateCanvas = useCallback((patch: Partial<CanvasSettings>) => {
    setCanvas((c) => ({ ...c, ...patch }));
  }, []);

  const commitHistoryOnly = useCallback(() => {
    setPast((p) => pushPast(p, snapshot()));
    setFuture([]);
  }, [snapshot]);

  const updateElement = useCallback(
    (id: string, patch: Partial<LabelElement>, recordHistory = true) => {
      const prev = elementsRef.current;
      const idx = prev.findIndex((e) => e.id === id);
      if (idx < 0) return;
      const next = [...prev];
      next[idx] = { ...prev[idx], ...patch } as LabelElement;
      applyElements(next, recordHistory);
    },
    [applyElements],
  );

  const updateElementsGeometry = useCallback(
    (
      updates: Array<{
        id: string;
        x: number;
        y: number;
        width: number;
        height: number;
        rotation: number;
      }>,
      recordHistory = true,
    ) => {
      const prev = elementsRef.current;
      const map = new Map(updates.map((u) => [u.id, u]));
      const next = prev.map((el) => {
        const u = map.get(el.id);
        if (!u) return el;
        return {
          ...el,
          x: u.x,
          y: u.y,
          width: u.width,
          height: u.height,
          rotation: u.rotation,
        } as LabelElement;
      });
      applyElements(next, recordHistory);
    },
    [applyElements],
  );

  const addElementAt = useCallback(
    (type: ElementType, x: number, y: number) => {
      const el = createDefaultElement(type, { x, y });
    applyElements([...elementsRef.current, el], true);
    setSelectedElementIds([el.id]);
    setPaletteTool(null);
  },
    [applyElements],
  );

  const deleteSelected = useCallback(() => {
    if (!selectedElementIds.length) return;
    const remove = new Set(selectedElementIds);
    applyElements(
      elementsRef.current.filter((e) => !remove.has(e.id)),
      true,
    );
    setSelectedElementIds([]);
  }, [applyElements, selectedElementIds]);

  const moveSelectedBy = useCallback(
    (dx: number, dy: number) => {
      if (!selectedElementIds.length) return;
      const sel = new Set(selectedElementIds);
      const next = elementsRef.current.map((el) =>
        sel.has(el.id)
          ? ({ ...el, x: el.x + dx, y: el.y + dy } as LabelElement)
          : el,
      );
      applyElements(next, false);
    },
    [applyElements, selectedElementIds],
  );

  const setViewport = useCallback((v: ViewportModel) => {
    setViewportState(v);
  }, []);

  const onPalettePointerCanvas = useCallback(() => {}, []);

  const undo = useCallback(() => {
    const p = pastRef.current;
    if (!p.length) return;
    const prevSnap = p[p.length - 1];
    setFuture((f) => [{ elements: elementsRef.current }, ...f]);
    setElements(prevSnap.elements);
    setSelectedElementIds([]);
    setPast(p.slice(0, -1));
  }, []);

  const redo = useCallback(() => {
    const f = futureRef.current;
    if (!f.length) return;
    const [head, ...rest] = f;
    setPast((p) => pushPast(p, { elements: elementsRef.current }));
    setElements(head.elements);
    setSelectedElementIds([]);
    setFuture(rest);
  }, []);

  const copySelection = useCallback(() => {
    const sel = new Set(selectedElementIds);
    const picked = elementsRef.current.filter((e) => sel.has(e.id));
    if (!picked.length) return;
    clipboardRef.current = picked.map((e) =>
      JSON.parse(JSON.stringify(e)),
    ) as LabelElement[];
  }, [selectedElementIds]);

  const pasteClipboard = useCallback(() => {
    const clip = clipboardRef.current;
    if (!clip?.length) return;
    const clones = clip.map((e) =>
      cloneElement(e, newElementId()),
    ) as LabelElement[];
    const offset = 12;
    const shifted = clones.map(
      (e) => ({ ...e, x: e.x + offset, y: e.y + offset }) as LabelElement,
    );
    applyElements([...elementsRef.current, ...shifted], true);
    setSelectedElementIds(shifted.map((e) => e.id));
  }, [applyElements]);

  const copyJsonToClipboard = useCallback(async () => {
    const doc = {
      elements: elementsRef.current,
      canvas,
      selectedElementIds,
      viewport,
    };
    await navigator.clipboard.writeText(JSON.stringify(doc, null, 2));
  }, [canvas, selectedElementIds, viewport]);

  useEffect(() => {
    if (!paletteTool) return;
    //console.log("selected", paletteTool);
    const onUp = (ev: PointerEvent) => {

      // dispatch drop event to Konva renderer (this avoids relying on Konva's onMouseUp which triggers after we've cleared paletteTool)
      window.dispatchEvent(new CustomEvent<DropEventDetail>("esl:drop-element", {
        detail: { tool: paletteTool, x: ev.clientX, y: ev.clientY }
      }));

      setPaletteTool(null);
      //console.log("unset", paletteTool);
    };
    window.addEventListener("pointerup", onUp, false);
    return () => window.removeEventListener("pointerup", onUp, false);
  }, [paletteTool]);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  return {
    elements,
    canvas,
    selectedElementIds,
    viewport,
    bindings,
    paletteTool,
    setPaletteTool,
    selectElements,
    updateCanvas,
    updateElement,
    updateElementsGeometry,
    addElementAt,
    deleteSelected,
    moveSelectedBy,
    setViewport,
    onPalettePointerCanvas,
    undo,
    redo,
    copySelection,
    pasteClipboard,
    copyJsonToClipboard,
    commitHistoryOnly,
    canUndo,
    canRedo,
    mouse
  };
}
