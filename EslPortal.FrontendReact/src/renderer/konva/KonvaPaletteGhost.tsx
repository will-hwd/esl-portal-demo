import { Group, Rect, Text } from "react-konva";
import type { ElementType } from "../../types/elements";

const LABEL: Record<ElementType, string> = {
  text: "Text",
  rectangle: "Rectangle",
  image: "Image",
};

export function KonvaPaletteGhost({
  type,
  x,
  y,
}: {
  type: ElementType;
  x: number;
  y: number;
}) {
  const w = type === "text" ? 160 : type === "image" ? 100 : 120;
  const h = type === "text" ? 36 : type === "image" ? 100 : 80;
  return (
    <Group x={x} y={y} opacity={0.45} listening={false}>
      <Rect
        width={w}
        height={h}
        fill="#a5b4fc"
        stroke="#4f46e5"
        strokeWidth={1}
        dash={[6, 4]}
      />
      <Text
        text={LABEL[type]}
        width={w}
        height={h}
        align="center"
        verticalAlign="middle"
        fontSize={12}
        fill="#312e81"
      />
    </Group>
  );
}
