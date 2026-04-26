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

  // article bindings - key value Record of property and values, maps to article json (product.name, product.price etc)
  const bindings = useMemo(() => flattenToBindings(MOCK_ARTICLE), []);  

  // history (undo / redo)
  const [past, setPast] = useState<EditorHistorySnapshot[]>([]); // array of snapshots, each snapshot is copy of elements state, used by undo
  const pastRef = useRef(past);

  useEffect(() => {
    pastRef.current = past;
  }, [past]);

  const [future, setFuture] = useState<EditorHistorySnapshot[]>([]); // used by redo
  const futureRef = useRef(future);
  
  useEffect(() => {
    futureRef.current = future;
  }, [future]);

  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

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

  // save changes to history stack (for undo / redo)
  const snapshot = useCallback(
    (): EditorHistorySnapshot => ({ elements: elementsRef.current }),
    [],
  );

  const commitHistoryOnly = useCallback(() => {
    setPast((p) => pushPast(p, snapshot()));
    setFuture([]);
  }, [snapshot]);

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

  // label elements (adding, updating, moving and resizing)
  const [elements, setElements] = useState<LabelElement[]>([]); // these are rendered to EditorPage.tsx and stored in 
  const elementsRef = useRef(elements);
  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);

  const [canvas, setCanvas] = useState<CanvasSettings>({
    width: 400,
    height: 280,
    background: "#ffffff",
  });

  const updateCanvas = useCallback((patch: Partial<CanvasSettings>) => {
    setCanvas((c) => ({ ...c, ...patch }));
  }, []);

  const [viewport, setViewportState] = useState<ViewportModel>({
    scale: 1,
    panX: 40,
    panY: 32,
  });

  const setViewport = useCallback((v: ViewportModel) => {
    setViewportState(v);
  }, []);

  const [paletteTool, setPaletteTool] = useState<ElementType | null>(null);

  // create elements by dropping them onto the canvas and dispatching an event to KonvaLabelRenderer
  useEffect(() => {
    if (!paletteTool) return;
    //console.log("selected", paletteTool);
    const onUp = (ev: PointerEvent) => {

      // dispatch drop event to Konva renderer (this avoids relying on Konva's onMouseUp which triggers after we've cleared paletteTool)
      window.dispatchEvent(new CustomEvent<DropEventDetail>("esl:drop-element", {
        detail: { tool: paletteTool }
      }));

      setPaletteTool(null);
      //console.log("unset", paletteTool);
    };
    window.addEventListener("pointerup", onUp, false);
    return () => window.removeEventListener("pointerup", onUp, false);
  }, [paletteTool]);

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

  const onPalettePointerCanvas = useCallback(() => {}, []);

  // copy json to clipboard for state persistence
  const clipboardRef = useRef<LabelElement[] | null>(null);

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

  interface EditorState {
    elements: LabelElement[]
    canvas: CanvasSettings
    selectedElementIds: string[]
    viewport: ViewportModel
  };

  const copyJsonToClipboard = useCallback(async () => {
    const doc = {
      elements: elementsRef.current,
      canvas,
      selectedElementIds,
      viewport,
    };
    await navigator.clipboard.writeText(JSON.stringify(doc, null, 2));
  }, [canvas, selectedElementIds, viewport]);

  const pasteJsonFromClipboard = useCallback(async () => {
    const json = await navigator.clipboard.readText()
    try{
      const state = JSON.parse(json) as EditorState;
      if(state == null){
        return;
      }
      if(state.canvas){
        setCanvas(state.canvas);
      }
      if(state.elements){
        setElements(state.elements);
      }
      if(state.selectedElementIds){
        setSelectedElementIds(state.selectedElementIds);
      }
      if(state.viewport){
        setViewport(state.viewport);
      }
    } catch(err){
      console.log("Unable to paste json", err);
    }
  }, [setCanvas, setElements, setSelectedElementIds, setViewport]);

  // capture mouse position for debugging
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

  // send elements to back / front
  const sendToFront = useCallback(() => {
    if (!selectedElementIds.length) return;

    const selected = new Set(selectedElementIds);
    const prev = elementsRef.current;

    const nonSelected = prev.filter(e => !selected.has(e.id));
    const selectedEls = prev.filter(e => selected.has(e.id));

    applyElements([...nonSelected, ...selectedEls], true);
  }, [applyElements, selectedElementIds]);

  const sendToBack = useCallback(() => {
    if (!selectedElementIds.length) return;

    const selected = new Set(selectedElementIds);
    const prev = elementsRef.current;

    const nonSelected = prev.filter(e => !selected.has(e.id));
    const selectedEls = prev.filter(e => selected.has(e.id));

    applyElements([...selectedEls, ...nonSelected], true);
  }, [applyElements, selectedElementIds]);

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
    pasteJsonFromClipboard,
    commitHistoryOnly,
    canUndo,
    canRedo,
    mouse,

    sendToBack,
    sendToFront
  };
}
