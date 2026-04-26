export type ElementType = "text" | "rectangle" | "image";
type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>
type PartialBy<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export interface BaseElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

/** Simple conditional styling for bound text (e.g. price). */
export interface TextConditionalFormatting {
  highlightNegativePrice: boolean;
  negativeColor: string;
}

export interface TextElement extends PartialBy<BaseElement, "width" | "height"> {
  type: "text";
  content: string;
  dataType: "text" | "price" | "date";
  format?: string;
  fontSize?: number;
  conditionalFormatting?: TextConditionalFormatting;
}

export interface ImageElement extends BaseElement {
  type: "image";
  /** Static URL when not using a binding. */
  src?: string;
  /** Dot-path into `AvailableBindings` (e.g. `product.imageUrl`). */
  srcBindingKey?: string;
  imageType: "normal" | "barcode";
  barcodeType?: string;
}

export interface RectangleElement extends BaseElement {
  type: "rectangle";
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}

export type LabelElement = TextElement | ImageElement | RectangleElement;
