import { useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import Konva from "konva";
import { Circle, Image as KonvaImage, Layer, Line, Rect, Stage, Text } from "react-konva";
import { CropState, PlacedStamp, Stroke, TextElement } from "../../../app/store/editorStore";
import { ToolMode } from "../../../app/store/uiStore";
import { GuideMarginDto } from "../../../api/dto";

function useImageElement(src?: string) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!src) {
      setImage(null);
      return;
    }
    const next = new window.Image();
    next.onload = () => setImage(next);
    next.src = src;
  }, [src]);

  return image;
}

type CanvasStageProps = {
  stageRef: RefObject<Konva.Stage | null>;
  width: number;
  height: number;
  sourceImageUrl: string;
  crop: CropState | null;
  cutoutImageUrl?: string;
  blurStrength: number;
  strokes: Stroke[];
  texts: TextElement[];
  stamps: PlacedStamp[];
  selectedTool: ToolMode;
  selectedElementId: string | null;
  previewMode: boolean;
  guideMargin?: GuideMarginDto | null;
  penColor: string;
  penThickness: number;
  onSelectElement: (id: string | null) => void;
  onCommitStroke: (stroke: Stroke) => void;
  onMoveText: (id: string, patch: Partial<TextElement>) => void;
  onMoveStamp: (id: string, patch: Partial<PlacedStamp>) => void;
};

export function CanvasStage(props: CanvasStageProps) {
  const sourceImage = useImageElement(props.sourceImageUrl);
  const cutoutImage = useImageElement(props.cutoutImageUrl);
  const [draftStroke, setDraftStroke] = useState<number[] | null>(null);

  const stampImages = useMemo(
    () =>
      Object.fromEntries(
        props.stamps.map((stamp) => {
          const img = new window.Image();
          img.src = stamp.imageUrl;
          return [stamp.id, img];
        })
      ),
    [props.stamps]
  );

  const crop = props.crop ?? { x: 0, y: 0, width: sourceImage?.width ?? props.width, height: sourceImage?.height ?? props.height };

  return (
    <div className="canvas-wrap">
      <Stage
        ref={props.stageRef}
        width={props.width}
        height={props.height}
        onMouseDown={(event) => {
          if (props.selectedTool !== "pen") {
            if (event.target === event.target.getStage()) {
              props.onSelectElement(null);
            }
            return;
          }
          const pointer = event.target.getStage()?.getPointerPosition();
          if (!pointer) {
            return;
          }
          setDraftStroke([pointer.x, pointer.y]);
        }}
        onMouseMove={(event) => {
          if (props.selectedTool !== "pen" || !draftStroke) {
            return;
          }
          const pointer = event.target.getStage()?.getPointerPosition();
          if (!pointer) {
            return;
          }
          setDraftStroke([...draftStroke, pointer.x, pointer.y]);
        }}
        onMouseUp={() => {
          if (props.selectedTool !== "pen" || !draftStroke || draftStroke.length < 4) {
            setDraftStroke(null);
            return;
          }
          props.onCommitStroke({
            id: `stroke_${crypto.randomUUID()}`,
            color: props.penColor,
            thickness: props.penThickness,
            points: draftStroke,
            opacity: 1,
          });
          setDraftStroke(null);
        }}
      >
        <Layer>
          <Rect x={0} y={0} width={props.width} height={props.height} fill={props.previewMode ? "#ffffff" : "#f8fafc"} />
          {sourceImage ? (
            <KonvaImage
              image={sourceImage}
              width={props.width}
              height={props.height}
              crop={crop}
              filters={props.blurStrength > 0 ? [Konva.Filters.Blur] : []}
              blurRadius={props.blurStrength}
            />
          ) : null}
          {cutoutImage ? (
            <KonvaImage
              image={cutoutImage}
              width={props.width}
              height={props.height}
              crop={crop}
            />
          ) : null}
        </Layer>

        <Layer>
          {props.strokes.map((stroke) => (
            <Line
              key={stroke.id}
              points={stroke.points}
              stroke={stroke.color}
              strokeWidth={stroke.thickness}
              opacity={stroke.opacity}
              lineCap="round"
              lineJoin="round"
              tension={0.4}
            />
          ))}
          {draftStroke ? (
            <Line
              points={draftStroke}
              stroke={props.penColor}
              strokeWidth={props.penThickness}
              lineCap="round"
              lineJoin="round"
            />
          ) : null}
        </Layer>

        <Layer>
          {props.texts.map((text) => (
            <Text
              key={text.id}
              text={text.content}
              x={text.x}
              y={text.y}
              rotation={text.rotation}
              fontSize={text.fontSize}
              fill={text.fontColor}
              draggable
              onClick={() => props.onSelectElement(text.id)}
              onTap={() => props.onSelectElement(text.id)}
              onDragEnd={(event) => props.onMoveText(text.id, { x: event.target.x(), y: event.target.y() })}
            />
          ))}

          {props.stamps.map((stamp) => (
            <KonvaImage
              key={stamp.id}
              image={stampImages[stamp.id]}
              x={stamp.x}
              y={stamp.y}
              width={stamp.widthPx * stamp.scaleRatio}
              height={stamp.heightPx * stamp.scaleRatio}
              rotation={stamp.rotation}
              opacity={stamp.opacity}
              draggable
              onClick={() => props.onSelectElement(stamp.id)}
              onTap={() => props.onSelectElement(stamp.id)}
              onDragEnd={(event) => props.onMoveStamp(stamp.id, { x: event.target.x(), y: event.target.y() })}
            />
          ))}

          {!props.previewMode && props.guideMargin ? (
            <Rect
              x={props.guideMargin.left}
              y={props.guideMargin.top}
              width={props.width - props.guideMargin.left - props.guideMargin.right}
              height={props.height - props.guideMargin.top - props.guideMargin.bottom}
              stroke="#ef476f"
              dash={[8, 6]}
            />
          ) : null}

          {!props.previewMode && props.crop ? (
            <Rect x={18} y={18} width={140} height={48} fill="rgba(20,33,61,0.7)" cornerRadius={12} />
          ) : null}
          {!props.previewMode && props.crop ? (
            <Text
              x={30}
              y={30}
              fill="#ffffff"
              fontSize={14}
              text={`crop ${Math.round(props.crop.width)} x ${Math.round(props.crop.height)}`}
            />
          ) : null}
          {props.selectedElementId ? (
            <Circle x={20} y={20} radius={6} fill="#ef476f" />
          ) : null}
        </Layer>
      </Stage>
    </div>
  );
}
