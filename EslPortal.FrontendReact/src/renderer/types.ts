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
