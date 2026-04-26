import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Group, Layer, Rect, Stage, Transformer, type KonvaNodeComponent, type StageProps } from "react-konva";
import type Konva from "konva";
import { KonvaLabelShape } from "./KonvaLabelShape";
import type { EditorRendererProps } from "../types";
import { KonvaPaletteGhost } from "./KonvaPaletteGhost";
import { useEditorContext, type DropEventDetail } from "../../useEditorContext";

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function stageToCanvas(
  stageX: number,
  stageY: number,
  viewport: { scale: number; panX: number; panY: number },
): { x: number; y: number } {
  return {
    x: (stageX - viewport.panX) / viewport.scale,
    y: (stageY - viewport.panY) / viewport.scale,
  };
}

export function KonvaLabelRenderer({
  elements,
  canvas,
  selectedElementIds,
  bindings,
  paletteTool,
  viewport,
  stageWidth,
  stageHeight,
  onSelectElements,
  onElementDragCommit,
  onElementsTransformCommit,
  onViewportChange,
  onDropFromPalette,
  onPalettePointerCanvas,
}: EditorRendererProps) {


  const [showMousePosition, setShowMousePosition] = useState(false);
  const { mouse } = useEditorContext(); // global mouse position on page
  const [stageMouse, setStageMouse] = useState({ x: 0, y: 0 }); // mouse position relative to Stage (Konva world)
  const [canvasMouse, setCanvasMouse] = useState<{ x: number; y: number } | null>(null); // mouse position relative to Canvas (label)

  const shapeRefs = useRef<Record<string, Konva.Node | null>>({});
  const trRef = useRef<Konva.Transformer>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);
  const stageRef = useRef<Konva.Stage>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const event = e as CustomEvent<DropEventDetail>;
      const { tool, x, y } = event.detail;
      endPan();
      const p = stageRef.current?.getPointerPosition();
      if(!p){
        //console.log("Unable to get position from stage getPointerPosition");
        return;
      }
      const c = stageToCanvas(p.x, p.y, viewport);
      const inside =
        c.x >= 0 && c.y >= 0 && c.x <= canvas.width && c.y <= canvas.height;

      //console.log("received esl:drop-element event with", tool, "at", x, y);
      //console.log("stage pointer position:", p.x, p.y, "canvas position:", c.x, c.y, "inside?", inside)
      //console.log("canvas width and height:", canvas.width, canvas.height)
      if (inside) onDropFromPalette(tool, c.x, c.y);
      setGhost(null);
      onPalettePointerCanvas(null);
    };

    window.addEventListener("esl:drop-element", handler);

    return () => {
      window.removeEventListener("esl:drop-element", handler);
    };
  }, [stageRef])

  const setShapeRef = useCallback((id: string) => {
    return (node: Konva.Node | null) => {
      shapeRefs.current[id] = node;
    };
  }, []);

  const selectedSet = useMemo(
    () => new Set(selectedElementIds),
    [selectedElementIds],
  );

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    const nodes = selectedElementIds
      .map((id) => shapeRefs.current[id])
      .filter((n): n is Konva.Node => Boolean(n));
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedElementIds, elements]);

  const handleWheel = useCallback(
    (e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault();
      const stage = e.target.getStage();
      if (!stage) return;
      const pointer = stage.getPointerPosition();
      if (!pointer) return;
      const dy = e.evt.deltaY;
      const oldScale = viewport.scale;
      const scaleBy = 1 - dy * 0.0012;
      const newScale = clamp(oldScale * scaleBy, 0.15, 5);
      const mouseTo = stageToCanvas(pointer.x, pointer.y, {
        ...viewport,
        scale: oldScale,
      });
      const newPanX = pointer.x - mouseTo.x * newScale;
      const newPanY = pointer.y - mouseTo.y * newScale;
      onViewportChange({
        scale: newScale,
        panX: newPanX,
        panY: newPanY,
      });
    },
    [onViewportChange, viewport],
  );

  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const onBgMouseDown = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target.name() !== "label-bg") return;
      if (paletteTool) return;
      isPanning.current = true;
      panStart.current = {
        x: e.evt.clientX,
        y: e.evt.clientY,
        panX: viewport.panX,
        panY: viewport.panY,
      };
    },
    [paletteTool, viewport.panX, viewport.panY],
  );

  const onStageMouseMove = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      //console.log("onStageMouseMove", stage);
      if (!stage) return;
      const p = stage.getPointerPosition();
      if (!p) return;

      setStageMouse({ x: p.x, y: p.y });
      const c = stageToCanvas(p.x, p.y, viewport);
      setCanvasMouse(c);

      if (isPanning.current) {
        const dx = e.evt.clientX - panStart.current.x;
        const dy = e.evt.clientY - panStart.current.y;
        onViewportChange({
          ...viewport,
          panX: panStart.current.panX + dx,
          panY: panStart.current.panY + dy,
        });
        return;
      }

      if (paletteTool) {
        const c = stageToCanvas(p.x, p.y, viewport);
        const inside =
          c.x >= 0 &&
          c.y >= 0 &&
          c.x <= canvas.width &&
          c.y <= canvas.height;
        if (inside) {
          setGhost({ x: c.x, y: c.y });
          onPalettePointerCanvas(c);
        } else {
          setGhost(null);
          onPalettePointerCanvas(null);
        }
      }
    },
    [
      canvas.height,
      canvas.width,
      onPalettePointerCanvas,
      onViewportChange,
      paletteTool,
      viewport,
    ],
  );

  const endPan = useCallback(() => {
    isPanning.current = false;
  }, []);

  const onBgClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target.name() !== "label-bg") return;
      if (paletteTool) return;
      onSelectElements([], false);
    },
    [onSelectElements, paletteTool],
  );

  const onTransformEnd = useCallback(() => {
    const tr = trRef.current;
    if (!tr) return;
    const updates = tr.nodes().map((node) => {
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();
      node.scaleX(1);
      node.scaleY(1);
      const w = Math.max(8, node.width() * scaleX);
      const h = Math.max(8, node.height() * scaleY);
      node.width(w);
      node.height(h);
      return {
        id: node.id(),
        x: node.x(),
        y: node.y(),
        width: w,
        height: h,
        rotation: node.rotation(),
      };
    });
    if (updates.length) onElementsTransformCommit(updates);
  }, [onElementsTransformCommit]);

  return (
    <>
    {
      showMousePosition &&
      <>
        <div style={{ top: mouse.y - 50, left: mouse.x }} className="z-50 fixed bg-black text-white text-xs px-1 py-1 rounded h-fit">
          {mouse.x}, {mouse.y}
        </div>
        <div style={{ top: (stageMouse?.y ?? 0), left: stageMouse?.x }} className="z-50 fixed bg-black text-white text-xs px-1 py-1 rounded h-fit">
          Stage: {stageMouse?.x}, {stageMouse?.y}
        </div>
        <div style={{ top: (canvasMouse?.y ?? 0), left: canvasMouse?.x }} className="z-50 fixed bg-black text-white text-xs px-1 py-1 rounded h-fit">
          Canvas: {canvasMouse?.x}, {canvasMouse?.y}
        </div>
      </>
    }
    <Stage
      ref={stageRef}
      width={stageWidth}
      height={stageHeight}
      onWheel={handleWheel}
      onMouseMove={onStageMouseMove}
      onMouseUp={(ev) => { endPan(); }}
      onMouseLeave={() => {
        endPan();
        if (paletteTool) {
          setGhost(null);
          onPalettePointerCanvas(null);
        }
      }}
      className="bg-zinc-100 dark:bg-zinc-900"
    >
      <Layer>
        <Group
          x={viewport.panX}
          y={viewport.panY}
          scaleX={viewport.scale}
          scaleY={viewport.scale}
          clipX={0}
          clipY={0}
          clipWidth={canvas.width}
          clipHeight={canvas.height}
        >
          <Rect
            name="label-bg"
            x={0}
            y={0}
            width={canvas.width}
            height={canvas.height}
            fill={canvas.background}
            stroke="#d4d4d8"
            strokeWidth={1}
            shadowBlur={12}
            shadowColor="rgba(0,0,0,0.12)"
            listening
            onMouseDown={onBgMouseDown}
            onClick={onBgClick}
          />
          {elements.map((el) => (
            <KonvaLabelShape
              key={el.id}
              element={el}
              bindings={bindings}
              isSelected={selectedSet.has(el.id)}
              shapeRef={setShapeRef(el.id)}
              onSelect={(additive) => onSelectElements([el.id], additive)}
              onDragEnd={onElementDragCommit}
            />
          ))}
          {paletteTool && ghost ? (
            <KonvaPaletteGhost type={paletteTool} x={ghost.x} y={ghost.y} />
          ) : null}
          <Transformer
            ref={trRef}
            rotateEnabled
            enabledAnchors={[
              "top-left",
              "top-center",
              "top-right",
              "middle-right",
              "middle-left",
              "bottom-left",
              "bottom-center",
              "bottom-right",
            ]}
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 8 || newBox.height < 8) return oldBox;
              return newBox;
            }}
            onTransformEnd={onTransformEnd}
          />
        </Group>
      </Layer>
    </Stage>
    </>
  );
}
