import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Group, Layer, Rect, Stage, Transformer, type KonvaNodeComponent, type StageProps } from "react-konva";
import type Konva from "konva";
import { KonvaLabelElement } from "./KonvaLabelElement";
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

interface EditorRendererProps {
  // pixel size of the Stage wrapper
  stageWidth: number;
  stageHeight: number;
}

export function KonvaLabelRenderer({
  stageWidth,
  stageHeight
}: EditorRendererProps) {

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
    onPalettePointerCanvas
  } = useEditorContext();


  const [showMousePosition, setShowMousePosition] = useState(false);
  const { mouse } = useEditorContext(); // global mouse position on page
  const [stageMouse, setStageMouse] = useState({ x: 0, y: 0 }); // mouse position relative to Stage (Konva world)
  const [canvasMouse, setCanvasMouse] = useState<{ x: number; y: number } | null>(null); // mouse position relative to Canvas (label)

  
  const stageRef = useRef<Konva.Stage>(null);

  // esl:drop-element event, dispatched by EditorContext on dropping an element
  useEffect(() => {
    const handler = (e: Event) => {
      const event = e as CustomEvent<DropEventDetail>;
      const { tool } = event.detail;

      endPan();

      const p = stageRef.current?.getPointerPosition();
      if(!p){
        console.log("Unable to get stage pointer position")
        return;
      }

      const c = stageToCanvas(p.x, p.y, viewport);
      //console.log("Dropping", tool, "at stage pos", p.x, p.y, "translated to canvas", c.x, c.y)
      const inside = c.x >= 0 && c.y >= 0 && c.x <= canvas.width && c.y <= canvas.height;
      if (inside) 
          addElementAt(tool, c.x, c.y);

      setGhost(null);
      onPalettePointerCanvas();
    };

    window.addEventListener("esl:drop-element", handler);

    return () => {
      window.removeEventListener("esl:drop-element", handler);
    };
  }, [stageRef, viewport, canvas])

  // panning (panX and Y stored in EditorContext, is applied to the Group konva element's x and y, child component position relative to group)
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const endPan = useCallback(() => {
    isPanning.current = false;
  }, []);

  const startPan = useCallback((x: number, y: number) => {
    if (paletteTool) return;
    isPanning.current = true;
    panStart.current = {
      x: x,
      y: y,
      panX: viewport.panX,
      panY: viewport.panY,
    };
  }, [paletteTool, viewport.panX, viewport.panY])

  // pan when holding down on stage background or canvas background
  const onStageMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if(e.target.name() !== "label-bg" && e.target.name() !== "stage") return;
    startPan(e.evt.clientX, e.evt.clientY);
  }, [startPan]);

  const onStageMouseUp = useCallback(() => {
    endPan();
  }, [endPan])

  // pan when scrolling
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
      setViewport({
        scale: newScale,
        panX: newPanX,
        panY: newPanY,
      });
    },
    [setViewport, viewport],
  );

  // set pan in EditorContext if isPanning or render ghost element if paletteTool set
  const onStageMouseMove = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      const stage = e.target.getStage();
      if (!stage) return;
      const p = stage.getPointerPosition();
      if (!p) return;

      setStageMouse({ x: p.x, y: p.y });
      const c = stageToCanvas(p.x, p.y, viewport);
      setCanvasMouse(c);

      if (isPanning.current) {
        const dx = e.evt.clientX - panStart.current.x;
        const dy = e.evt.clientY - panStart.current.y;
        setViewport({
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
          onPalettePointerCanvas();
        } else {
          setGhost(null);
          onPalettePointerCanvas();
        }
      }
    },
    [
      canvas.height,
      canvas.width,
      onPalettePointerCanvas,
      setViewport,
      paletteTool,
      viewport,
    ],
  );

  // elements
  const elementRefs = useRef<Record<string, Konva.Node | null>>({}); // ref of all rendered Konva nodes (elements), used when rendering transformer over selected elements
  const transformerRef = useRef<Konva.Transformer>(null);
  const [ghost, setGhost] = useState<{ x: number; y: number } | null>(null);

  // called when elements generated initially
  const setElementRef = useCallback((id: string) => {
    return (node: Konva.Node | null) => {
      elementRefs.current[id] = node;
    };
  }, []);

  // Set of selected element id's array
  const selectedSet = useMemo(
    () => new Set(selectedElementIds),
    [selectedElementIds],
  );

  const resizableElementsSelected = useMemo(() => {
    return elements.some(el => selectedElementIds.includes(el.id) && el.type != "text");
  }, [elements, selectedElementIds])

  // draw transformer over selected elements
  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const nodes = selectedElementIds // get selected elements as konva nodes
      .map((id) => elementRefs.current[id])
      .filter((n): n is Konva.Node => Boolean(n));

    tr.nodes(nodes);
    tr.getLayer()?.batchDraw(); // better optimized version of draw (works well with grouped elements)
  }, [selectedElementIds, elements]);

  // set initial width and height if not present (for text, after render get calculated size)
  useEffect(() => {
    for(const element of elements){
      if(!element.width || !element.height){
        const node = elementRefs.current[element.id];
        const width = node?.width();
        const height = node?.height();
        //console.log(element.type, "element", element.id, "has no width or height, node dims set to", width, height);        
      }
    }
  }, [elements]);

  // clear selected elements on canvas click (label background)
  const onCanvasClick = useCallback(
    (e: Konva.KonvaEventObject<MouseEvent>) => {
      if (e.target.name() !== "label-bg") return;
      if (paletteTool) return;
      selectElements([], false);
    },
    [selectElements, paletteTool],
  );

  // apply updates from transform of selected elements
  const onTransformEnd = useCallback(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const updates = tr.nodes().map((node) => {
      const element = elements.find(e => e.id == node.id());

      const scaleX = node.scaleX();
      const scaleY = node.scaleY();
      node.scaleX(1);
      node.scaleY(1);
      const w = element?.width ? Math.max(8, node.width() * scaleX) : undefined;
      const h = element?.height ? Math.max(8, node.height() * scaleY) : undefined;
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
    if (updates.length) updateElementsGeometry(updates, true);
  }, [updateElementsGeometry, elements]);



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
      name="stage"
      width={stageWidth}
      height={stageHeight}
      onWheel={handleWheel}
      onMouseMove={onStageMouseMove}
      onMouseUp={onStageMouseUp}
      onMouseDown={onStageMouseDown}
      onMouseLeave={() => {
        endPan();
        if (paletteTool) {
          setGhost(null);
          onPalettePointerCanvas();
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
            onClick={onCanvasClick}
          />
          {elements.map((el) => (
            <KonvaLabelElement
              key={el.id}
              element={el}
              bindings={bindings}
              isSelected={selectedSet.has(el.id)}
              elementRef={setElementRef(el.id)}
              onSelect={(additive) => selectElements([el.id], additive)}
              onDragEnd={onElementDragCommit}
            />
          ))}
          {paletteTool && ghost ? (
            <KonvaPaletteGhost type={paletteTool} x={ghost.x} y={ghost.y} />
          ) : null}
          <Transformer
            ref={transformerRef}
            rotateEnabled
            enabledAnchors={resizableElementsSelected ? [
              "top-left",
              "top-center",
              "top-right",
              "middle-right",
              "middle-left",
              "bottom-left",
              "bottom-center",
              "bottom-right",
            ] : []}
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
