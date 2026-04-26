import type { AvailableBindings } from "../editor/bindings";
import type { ElementType, LabelElement } from "../types/elements";

export interface CanvasModel {
  width: number;
  height: number;
  background: string;
}

export interface ViewportModel {
  scale: number;
  panX: number;
  panY: number;
}

export interface PaletteGhostModel {
  elementType: ElementType;
  x: number;
  y: number;
}

export interface ElementGeometryUpdate {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

/** Callbacks from the canvas — no Konva types here. */
export interface EditorRendererCallbacks {
  onSelectElements: (ids: string[], additive: boolean) => void;
  onElementDragCommit: (id: string, x: number, y: number) => void;
  onElementsTransformCommit: (updates: ElementGeometryUpdate[]) => void;
  onViewportChange: (next: ViewportModel) => void;
  onDropFromPalette: (elementType: ElementType, x: number, y: number) => void;
  /** Canvas-space pointer while a palette tool drag is active. */
  onPalettePointerCanvas: (point: { x: number; y: number } | null) => void;
}

export interface EditorRendererProps extends EditorRendererCallbacks {
  elements: LabelElement[];
  canvas: CanvasModel;
  selectedElementIds: string[];
  bindings: AvailableBindings;
  /** Active palette element type being placed, or null. */
  paletteTool: ElementType | null;
  viewport: ViewportModel;
  /** Pixel size of the Stage wrapper. */
  stageWidth: number;
  stageHeight: number;
}
