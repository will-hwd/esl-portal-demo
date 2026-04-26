export type {
  CanvasModel,
  EditorRendererCallbacks,
  EditorRendererProps,
  ElementGeometryUpdate,
  PaletteGhostModel,
  ViewportModel,
} from "./types";
export { KonvaLabelRenderer } from "./konva/KonvaLabelRenderer";

/** Default canvas implementation — swap for SkiaSharp preview, PDF, etc. */
export { KonvaLabelRenderer as LabelRenderer } from "./konva/KonvaLabelRenderer";
