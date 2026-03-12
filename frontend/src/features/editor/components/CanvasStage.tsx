import { useEffect, useMemo, useState } from "react";
import type { RefObject } from "react";
import Konva from "konva";
import { Circle, Image as KonvaImage, Label, Layer, Line, Rect, Stage, Tag, Text } from "react-konva";
import { ExportPresetDto, GuideMarginDto } from "../../../api/dto";
import { CropState, PlacedStamp, Stroke, TextElement } from "../../../app/store/editorStore";
import { ToolMode } from "../../../app/store/uiStore";
import { clampCropRect } from "../utils/cropFrame";
import { TextBackgroundStyle } from "../../../shared/constants/textStyles";

const EXPORT_GUIDE_NAME = "export-guide";
const TEXT_BACKGROUND_PADDING = 14;
const TEXT_BACKGROUND_CORNER_RADIUS = 18;
const TEXT_BACKGROUND_STROKE = "rgba(20, 33, 61, 0.18)";
const TEXT_POINTER_WIDTH = 18;
const TEXT_POINTER_HEIGHT = 14;

function getPointerDirection(style: TextBackgroundStyle): "none" | "up" | "right" | "down" | "left" {
  switch (style) {
    case "bubble-up":
      return "up";
    case "bubble-right":
      return "right";
    case "bubble-down":
      return "down";
    case "bubble-left":
      return "left";
    default:
      return "none";
  }
}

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
  activePreset: ExportPresetDto | null;
  selectedTool: ToolMode;
  selectedElementId: string | null;
  previewMode: boolean;
  guideMargin?: GuideMarginDto | null;
  penColor: string;
  penThickness: number;
  onSelectElement: (id: string | null) => void;
  onCropChange: (crop: CropState) => void;
  onCropChangeCommitted: () => void;
  onCutoutImageLoaded: (imageUrl: string) => void;
  onCommitStroke: (stroke: Stroke) => void;
  onMoveText: (id: string, patch: Partial<TextElement>) => void;
  onMoveStamp: (id: string, patch: Partial<PlacedStamp>) => void;
};

export function CanvasStage(props: CanvasStageProps) {
  const sourceImage = useImageElement(props.sourceImageUrl);
  const cutoutImage = useImageElement(props.cutoutImageUrl);
  const [draftStroke, setDraftStroke] = useState<number[] | null>(null);
  const showSourceLayer = !cutoutImage || props.blurStrength > 0;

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

  const crop = props.crop ? clampCropRect(props.crop, props.width, props.height) : null;
  const cropGuide = useMemo(() => {
    if (!crop || !props.activePreset || !props.guideMargin) {
      return null;
    }
    return {
      x: crop.x + (crop.width * props.guideMargin.left) / props.activePreset.widthPx,
      y: crop.y + (crop.height * props.guideMargin.top) / props.activePreset.heightPx,
      width: crop.width - (crop.width * (props.guideMargin.left + props.guideMargin.right)) / props.activePreset.widthPx,
      height: crop.height - (crop.height * (props.guideMargin.top + props.guideMargin.bottom)) / props.activePreset.heightPx,
    };
  }, [crop, props.activePreset, props.guideMargin]);

  useEffect(() => {
    if (!cutoutImage || !props.cutoutImageUrl) {
      return;
    }
    props.onCutoutImageLoaded(props.cutoutImageUrl);
  }, [cutoutImage, props.cutoutImageUrl, props.onCutoutImageLoaded]);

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
          {sourceImage && showSourceLayer ? (
            <KonvaImage
              image={sourceImage}
              width={props.width}
              height={props.height}
              filters={props.blurStrength > 0 ? [Konva.Filters.Blur] : []}
              blurRadius={props.blurStrength}
            />
          ) : null}
          {cutoutImage ? <KonvaImage image={cutoutImage} width={props.width} height={props.height} /> : null}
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
            text.backgroundStyle === "none" ? (
              <Text
                key={text.id}
                text={text.content}
                x={text.x}
                y={text.y}
                rotation={text.rotation}
                fontSize={text.fontSize}
                fontFamily={text.fontFamily}
                fill={text.fontColor}
                draggable
                onClick={() => props.onSelectElement(text.id)}
                onTap={() => props.onSelectElement(text.id)}
                onDragEnd={(event) => props.onMoveText(text.id, { x: event.target.x(), y: event.target.y() })}
              />
            ) : (
              <Label
                key={text.id}
                x={text.x}
                y={text.y}
                rotation={text.rotation}
                draggable
                onClick={() => props.onSelectElement(text.id)}
                onTap={() => props.onSelectElement(text.id)}
                onDragEnd={(event) => props.onMoveText(text.id, { x: event.target.x(), y: event.target.y() })}
              >
                <Tag
                  fill={text.backgroundColor ?? "#ffffff"}
                  stroke={TEXT_BACKGROUND_STROKE}
                  strokeWidth={1}
                  cornerRadius={TEXT_BACKGROUND_CORNER_RADIUS}
                  pointerDirection={getPointerDirection(text.backgroundStyle)}
                  pointerWidth={TEXT_POINTER_WIDTH}
                  pointerHeight={TEXT_POINTER_HEIGHT}
                />
                <Text
                  text={text.content}
                  fontSize={text.fontSize}
                  fontFamily={text.fontFamily}
                  fill={text.fontColor}
                  padding={TEXT_BACKGROUND_PADDING}
                />
              </Label>
            )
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

          {!props.previewMode && props.activePreset && crop ? (
            <>
              <Rect
                x={0}
                y={0}
                width={props.width}
                height={crop.y}
                fill="rgba(20,33,61,0.56)"
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
              <Rect
                x={0}
                y={crop.y}
                width={crop.x}
                height={crop.height}
                fill="rgba(20,33,61,0.56)"
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
              <Rect
                x={crop.x + crop.width}
                y={crop.y}
                width={props.width - crop.x - crop.width}
                height={crop.height}
                fill="rgba(20,33,61,0.56)"
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
              <Rect
                x={0}
                y={crop.y + crop.height}
                width={props.width}
                height={props.height - crop.y - crop.height}
                fill="rgba(20,33,61,0.56)"
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
              {cropGuide ? (
                <Rect
                  x={cropGuide.x}
                  y={cropGuide.y}
                  width={cropGuide.width}
                  height={cropGuide.height}
                  stroke="#ef476f"
                  dash={[8, 6]}
                  listening={false}
                  name={EXPORT_GUIDE_NAME}
                />
              ) : null}
              <Rect
                x={crop.x}
                y={crop.y}
                width={crop.width}
                height={crop.height}
                stroke="#f8fafc"
                strokeWidth={2}
                dash={props.selectedTool === "crop" ? [10, 6] : undefined}
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
              <Rect
                x={crop.x}
                y={crop.y}
                width={crop.width}
                height={crop.height}
                draggable={props.selectedTool === "crop"}
                fill="rgba(255,255,255,0.001)"
                listening={props.selectedTool === "crop"}
                dragBoundFunc={(position) => ({
                  x: Math.max(0, Math.min(position.x, props.width - crop.width)),
                  y: Math.max(0, Math.min(position.y, props.height - crop.height)),
                })}
                onDragMove={(event) =>
                  props.onCropChange({
                    ...crop,
                    x: event.target.x(),
                    y: event.target.y(),
                  })
                }
                onDragEnd={(event) => {
                  props.onCropChange({
                    ...crop,
                    x: event.target.x(),
                    y: event.target.y(),
                  });
                  props.onCropChangeCommitted();
                }}
              />
              <Rect
                x={18}
                y={18}
                width={260}
                height={48}
                fill="rgba(20,33,61,0.72)"
                cornerRadius={12}
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
              <Text
                x={30}
                y={31}
                fill="#ffffff"
                fontSize={14}
                text={`${props.activePreset.presetName} ${props.activePreset.widthPx} x ${props.activePreset.heightPx}`}
                listening={false}
                name={EXPORT_GUIDE_NAME}
              />
            </>
          ) : null}
          {props.selectedElementId ? (
            <Circle x={20} y={20} radius={6} fill="#ef476f" />
          ) : null}
        </Layer>
      </Stage>
    </div>
  );
}
