import { Group, Image as KonvaImage, Rect, Text, type KonvaNodeComponent } from "react-konva";
import type Konva from "konva";
import type { LabelElement } from "../../types/elements";
import type { AvailableBindings } from "../../editor/bindings";
import { resolveBindings } from "../../editor/bindings";
import { useHtmlImage } from "./hooks/useHtmlImage";
import { getResolvedText, getTextFill } from "./textDisplay";

function imageUrlFor(
  el: Extract<LabelElement, { type: "image" }>,
  bindings: AvailableBindings,
): string | undefined {
  if (el.srcBindingKey) {
    const v = bindings[el.srcBindingKey];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return el.src;
}

export interface KonvaLabelShapeProps {
  element: LabelElement;
  bindings: AvailableBindings;
  isSelected: boolean;
  onSelect: (additive: boolean) => void;
  onDragEnd: (id: string, x: number, y: number) => void;
  elementRef: (node: Konva.Node | null) => void;
}

function KonvaImageWithUrl({
  url,
  base,
  isSelected,
}: {
  url: string;
  base: Record<string, unknown>;
  isSelected: boolean;
}) {
  const img = useHtmlImage(url);
  if (!img) {
    return (
      <Group {...base}>
        <Rect
          width={base.width as number}
          height={base.height as number}
          fill="#e5e7eb"
          stroke={isSelected ? "#6366f1" : "#d1d5db"}
          strokeWidth={isSelected ? 2 : 1}
        />
        <Text
          text="Loading…"
          width={base.width as number}
          height={base.height as number}
          align="center"
          verticalAlign="middle"
          fontSize={12}
          fill="#6b7280"
        />
      </Group>
    );
  }
  return (
    <KonvaImage
      {...base}
      image={img}
      stroke={isSelected ? "#6366f1" : undefined}
      strokeWidth={isSelected ? 2 : 0}
    />
  );
}

export function KonvaLabelElement({
  element: el,
  bindings,
  isSelected,
  onSelect,
  onDragEnd,
  elementRef,
}: KonvaLabelShapeProps) {
  const onClickShape = (e: Konva.KonvaEventObject<MouseEvent>) => {
    e.cancelBubble = true;
    onSelect(e.evt.shiftKey);
  };

  const onDragEndShape = (e: Konva.KonvaEventObject<DragEvent>) => {
    const n = e.target;
    onDragEnd(el.id, n.x(), n.y());
  };

  const base = {
    id: el.id,
    name: el.id,
    x: el.x,
    y: el.y,
    width: (el as any).width,
    height: (el as any).height,
    rotation: el.rotation,
    draggable: true,
    onClick: onClickShape,
    onTap: (e: Konva.KonvaEventObject<TouchEvent>) => {
      e.cancelBubble = true;
      onSelect(false);
    },
    onDragEnd: onDragEndShape,
    ref: elementRef,
  } as Partial<KonvaNodeComponent<Konva.Node, Konva.NodeConfig>>;

  if (el.type === "rectangle") {
    return (
      <Rect
        {...base}
        fill={el.fill}
        stroke={el.stroke}
        strokeWidth={el.strokeWidth ?? 0}
        shadowColor={isSelected ? "rgba(99,102,241,0.35)" : undefined}
        shadowBlur={isSelected ? 8 : 0}
      />
    );
  }

  if (el.type === "text") {
    const resolved = getResolvedText(el, bindings);
    const fill = getTextFill(el, resolved, bindings);
    return (
      <Text
        {...base}
        text={resolved || " "}
        fill={fill}
        width={undefined}
        height={undefined}
        fontSize={el.fontSize || 16}
        verticalAlign="middle"
        padding={4}
        shadowColor={isSelected ? "rgba(99,102,241,0.35)" : undefined}
        shadowBlur={isSelected ? 8 : 0}
      />
    );
  }

  if (el.imageType === "barcode") {
    const code =
      el.srcBindingKey && typeof bindings[el.srcBindingKey] === "string"
        ? String(bindings[el.srcBindingKey])
        : resolveBindings("{{product.barcode}}", bindings) || "—";
    return (
      <Group {...base}>
        <Rect
          width={el.width}
          height={el.height}
          fill="#f9fafb"
          stroke="#6b7280"
          strokeWidth={1}
        />
        <Text
          text={code}
          width={el.width}
          height={el.height * 0.55}
          y={el.height * 0.12}
          align="center"
          verticalAlign="middle"
          fontSize={Math.min(14, el.height * 0.22)}
          fill="#111827"
          fontFamily="ui-monospace, monospace"
        />
        <Text
          text={el.barcodeType ?? "CODE128"}
          width={el.width}
          y={el.height * 0.68}
          align="center"
          fontSize={10}
          fill="#6b7280"
        />
      </Group>
    );
  }

  const url = imageUrlFor(el, bindings);
  if (!url) {
    return (
      <Group {...base}>
        <Rect
          width={el.width}
          height={el.height}
          fill="#e5e7eb"
          stroke={isSelected ? "#6366f1" : "#d1d5db"}
          strokeWidth={isSelected ? 2 : 1}
        />
        <Text
          text="Image"
          width={el.width}
          height={el.height}
          align="center"
          verticalAlign="middle"
          fontSize={12}
          fill="#6b7280"
        />
      </Group>
    );
  }

  return (
    <KonvaImageWithUrl url={url} base={base} isSelected={isSelected} />
  );
}
