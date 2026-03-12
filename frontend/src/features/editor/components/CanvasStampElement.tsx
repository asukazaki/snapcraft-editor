import { useEffect, useRef } from "react";
import Konva from "konva";
import { Group, Image as KonvaImage, Rect, Transformer } from "react-konva";
import { PlacedStamp } from "../../../app/store/editorStore";
import { normalizeResizedStampFrame } from "../utils/elementTransform";
import { EXPORT_UI_NAME } from "./CanvasTextElement";

type CanvasStampElementProps = {
  stamp: PlacedStamp;
  image?: HTMLImageElement;
  selected: boolean;
  canResize: boolean;
  onSelect: () => void;
  onMove: (patch: Pick<PlacedStamp, "x" | "y">) => void;
  onResize: (patch: Pick<PlacedStamp, "x" | "y" | "widthPx" | "heightPx">) => void;
};

const RESIZE_ANCHORS = [
  "top-left",
  "top-center",
  "top-right",
  "middle-right",
  "bottom-right",
  "bottom-center",
  "bottom-left",
  "middle-left",
] as const;

export function CanvasStampElement({ stamp, image, selected, canResize, onSelect, onMove, onResize }: CanvasStampElementProps) {
  const groupRef = useRef<Konva.Group | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const renderedWidth = stamp.widthPx * stamp.scaleRatio;
  const renderedHeight = stamp.heightPx * stamp.scaleRatio;

  useEffect(() => {
    if (!selected || !canResize || !groupRef.current || !transformerRef.current) {
      return;
    }
    transformerRef.current.nodes([groupRef.current]);
    transformerRef.current.getLayer()?.batchDraw();
  }, [canResize, selected]);

  return (
    <>
      <Group
        ref={groupRef}
        x={stamp.x}
        y={stamp.y}
        rotation={stamp.rotation}
        opacity={stamp.opacity}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(event) => onMove({ x: event.target.x(), y: event.target.y() })}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) {
            return;
          }
          const patch = normalizeResizedStampFrame({
            x: node.x(),
            y: node.y(),
            widthPx: stamp.widthPx,
            heightPx: stamp.heightPx,
            scaleRatio: stamp.scaleRatio,
            scaleX: node.scaleX(),
            scaleY: node.scaleY(),
          });
          node.scaleX(1);
          node.scaleY(1);
          onResize(patch);
        }}
      >
        <Rect x={0} y={0} width={renderedWidth} height={renderedHeight} fill="rgba(255,255,255,0.001)" />
        {image ? <KonvaImage image={image} x={0} y={0} width={renderedWidth} height={renderedHeight} listening={false} /> : null}
        {selected && !canResize ? (
          <Rect
            x={0}
            y={0}
            width={renderedWidth}
            height={renderedHeight}
            stroke="#14b8a6"
            strokeWidth={1.5}
            dash={[8, 4]}
            listening={false}
            name={EXPORT_UI_NAME}
          />
        ) : null}
      </Group>
      {selected && canResize ? (
        <Transformer
          ref={transformerRef}
          rotateEnabled={false}
          keepRatio={false}
          flipEnabled={false}
          enabledAnchors={[...RESIZE_ANCHORS]}
          borderStroke="#14b8a6"
          borderStrokeWidth={1.5}
          borderDash={[8, 4]}
          anchorSize={14}
          anchorCornerRadius={4}
          anchorFill="#ffffff"
          anchorStroke="#14b8a6"
          anchorStrokeWidth={2}
          name={EXPORT_UI_NAME}
        />
      ) : null}
    </>
  );
}
