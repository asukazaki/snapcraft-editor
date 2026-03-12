import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import Konva from "konva";
import { Circle, Group, Image as KonvaImage, Layer, Line, Rect, Stage, Transformer } from "react-konva";
import { ExportPresetDto, GuideMarginDto } from "../../../api/dto";
import { ConcentrationLineEffect, CropState, ImageTransformState, PlacedStamp, Stroke, TextElement } from "../../../app/store/editorStore";
import { CropInteractionMode, ToolMode } from "../../../app/store/uiStore";
import { clampCropRect, CropResizeDirection, resizeCropRect } from "../utils/cropFrame";
import { normalizeResizedEffectFrame } from "../utils/elementTransform";
import { CanvasStampElement } from "./CanvasStampElement";
import { CanvasTextElement, EXPORT_UI_NAME } from "./CanvasTextElement";

const EXPORT_GUIDE_NAME = "export-guide";
const HANDLE_SIZE = 14;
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

const RESIZE_HANDLES: Array<{
  direction: CropResizeDirection;
  cursor: string;
  position: (crop: CropState) => { x: number; y: number };
}> = [
  { direction: "n", cursor: "ns-resize", position: (crop) => ({ x: crop.x + crop.width / 2, y: crop.y }) },
  { direction: "s", cursor: "ns-resize", position: (crop) => ({ x: crop.x + crop.width / 2, y: crop.y + crop.height }) },
  { direction: "w", cursor: "ew-resize", position: (crop) => ({ x: crop.x, y: crop.y + crop.height / 2 }) },
  { direction: "e", cursor: "ew-resize", position: (crop) => ({ x: crop.x + crop.width, y: crop.y + crop.height / 2 }) },
  { direction: "nw", cursor: "nwse-resize", position: (crop) => ({ x: crop.x, y: crop.y }) },
  { direction: "ne", cursor: "nesw-resize", position: (crop) => ({ x: crop.x + crop.width, y: crop.y }) },
  { direction: "sw", cursor: "nesw-resize", position: (crop) => ({ x: crop.x, y: crop.y + crop.height }) },
  { direction: "se", cursor: "nwse-resize", position: (crop) => ({ x: crop.x + crop.width, y: crop.y + crop.height }) },
];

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

function setCursor(stage: Konva.Stage | null, cursor: string) {
  if (!stage) {
    return;
  }
  stage.container().style.cursor = cursor;
}

function getImageRect(transform: ImageTransformState, canvasWidth: number, canvasHeight: number) {
  return {
    x: transform.offsetX,
    y: transform.offsetY,
    width: canvasWidth * transform.scale,
    height: canvasHeight * transform.scale,
  };
}

function buildConcentrationLinePoints(effect: ConcentrationLineEffect, index: number) {
  if (effect.kind !== "concentration") {
    return [0, 0, 0, 0];
  }
  const widthPx = Math.max(40, effect.widthPx);
  const heightPx = Math.max(40, effect.heightPx);
  const lineCount = Math.max(12, Math.round(effect.lineCount));
  const centerX = widthPx / 2;
  const centerY = heightPx / 2;
  const maxRadius = Math.sqrt(centerX ** 2 + centerY ** 2);
  const angle = (Math.PI * 2 * index) / lineCount;
  const startRadius = maxRadius * Math.min(0.8, Math.max(0.05, effect.innerRadiusRatio)) * (0.84 + (index % 5) * 0.04);
  const endRadius = maxRadius * (0.88 + (index % 4) * 0.04);

  return [
    centerX + Math.cos(angle) * startRadius,
    centerY + Math.sin(angle) * startRadius,
    centerX + Math.cos(angle) * endRadius,
    centerY + Math.sin(angle) * endRadius,
  ];
}

function getStrokeWidth(effect: ConcentrationLineEffect, index: number) {
  if (effect.kind !== "concentration") {
    return 1;
  }
  return Math.max(1, effect.strokeWidthPx) * (0.8 + (index % 4) * 0.12);
}

type ConcentrationLineNodeProps = {
  effect: ConcentrationLineEffect;
  selected: boolean;
  canResize: boolean;
  onSelect: () => void;
  onMove: (patch: Partial<ConcentrationLineEffect>) => void;
  onResize: (patch: Pick<ConcentrationLineEffect, "x" | "y" | "widthPx" | "heightPx">) => void;
};

function ConcentrationLineNode({ effect, selected, canResize, onSelect, onMove, onResize }: ConcentrationLineNodeProps) {
  const groupRef = useRef<Konva.Group | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const widthPx = Math.max(40, effect.widthPx);
  const heightPx = Math.max(40, effect.heightPx);
  const lineCount = effect.kind === "concentration" ? Math.max(12, Math.round(effect.lineCount)) : 0;
  const effectImage = useImageElement(effect.kind === "concentration-image" ? effect.imageUrl : undefined);
  const linePoints = useMemo(
    () =>
      effect.kind === "concentration"
        ? Array.from({ length: lineCount }, (_, index) => buildConcentrationLinePoints({ ...effect, widthPx, heightPx, lineCount }, index))
        : [],
    [effect, heightPx, lineCount, widthPx]
  );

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
        x={effect.x + widthPx / 2}
        y={effect.y + heightPx / 2}
        offsetX={widthPx / 2}
        offsetY={heightPx / 2}
        rotation={effect.rotation}
        opacity={effect.opacity}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(event) =>
          onMove({
            x: event.target.x() - widthPx / 2,
            y: event.target.y() - heightPx / 2,
          })
        }
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) {
            return;
          }
          const patch = normalizeResizedEffectFrame({
            centerX: node.x(),
            centerY: node.y(),
            widthPx,
            heightPx,
            scaleX: node.scaleX(),
            scaleY: node.scaleY(),
          });
          node.scaleX(1);
          node.scaleY(1);
          onResize(patch);
        }}
      >
        <Rect x={0} y={0} width={widthPx} height={heightPx} fill="rgba(255,255,255,0.001)" />
        {effect.kind === "concentration"
          ? linePoints.map((points, index) => (
              <Line
                key={`${effect.id}_${index}`}
                points={points}
                stroke={effect.color}
                strokeWidth={getStrokeWidth(effect, index)}
                lineCap="round"
                listening={false}
              />
            ))
          : null}
        {effect.kind === "concentration-image" && effectImage ? (
          <KonvaImage image={effectImage} x={0} y={0} width={widthPx} height={heightPx} listening={false} />
        ) : null}
        {selected && !canResize ? (
          <Rect
            x={0}
            y={0}
            width={widthPx}
            height={heightPx}
            stroke="#ef476f"
            strokeWidth={2}
            dash={[10, 6]}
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
          borderStroke="#ef476f"
          borderStrokeWidth={2}
          borderDash={[10, 6]}
          anchorSize={14}
          anchorCornerRadius={4}
          anchorFill="#ffffff"
          anchorStroke="#ef476f"
          anchorStrokeWidth={2}
          name={EXPORT_UI_NAME}
        />
      ) : null}
    </>
  );
}

type CanvasStageProps = {
  stageRef: RefObject<Konva.Stage | null>;
  width: number;
  height: number;
  sourceImageUrl: string;
  canvasBackgroundColor: string;
  crop: CropState | null;
  imageTransform: ImageTransformState;
  cropInteractionMode: CropInteractionMode;
  cutoutImageUrl?: string;
  blurStrength: number;
  strokes: Stroke[];
  texts: TextElement[];
  stamps: PlacedStamp[];
  effects: ConcentrationLineEffect[];
  activePreset: ExportPresetDto | null;
  selectedTool: ToolMode;
  selectedElementId: string | null;
  previewMode: boolean;
  previewImageUrl?: string | null;
  previewWidth?: number;
  previewHeight?: number;
  previewLoading?: boolean;
  previewError?: string | null;
  guideMargin?: GuideMarginDto | null;
  penColor: string;
  penThickness: number;
  onSelectElement: (id: string | null) => void;
  onCropChange: (crop: CropState) => void;
  onCropChangeCommitted: () => void;
  onImageTransformChange: (imageTransform: ImageTransformState) => void;
  onImageTransformChangeCommitted: () => void;
  onCutoutImageLoaded: (imageUrl: string) => void;
  onCommitStroke: (stroke: Stroke) => void;
  onMoveText: (id: string, patch: Partial<TextElement>) => void;
  onMoveStamp: (id: string, patch: Partial<PlacedStamp>) => void;
  onMoveEffect: (id: string, patch: Partial<ConcentrationLineEffect>) => void;
};

export function CanvasStage(props: CanvasStageProps) {
  const sourceImage = useImageElement(props.sourceImageUrl);
  const cutoutImage = useImageElement(props.cutoutImageUrl);
  const [draftStroke, setDraftStroke] = useState<number[] | null>(null);
  const [imageDragStart, setImageDragStart] = useState<{
    pointerX: number;
    pointerY: number;
    imageTransform: ImageTransformState;
  } | null>(null);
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
  const sortedEffects = useMemo(
    () => [...props.effects].sort((left, right) => left.zOrder - right.zOrder),
    [props.effects]
  );
  const underImageEffects = useMemo(
    () => sortedEffects.filter((effect) => effect.placement === "under-image"),
    [sortedEffects]
  );
  const overImageEffects = useMemo(
    () => sortedEffects.filter((effect) => effect.placement === "over-image"),
    [sortedEffects]
  );
  const underStampEffects = useMemo(
    () => sortedEffects.filter((effect) => effect.placement === "under-stamp"),
    [sortedEffects]
  );
  const sortedTexts = useMemo(() => [...props.texts].sort((left, right) => left.zOrder - right.zOrder), [props.texts]);
  const sortedStamps = useMemo(() => [...props.stamps].sort((left, right) => left.zOrder - right.zOrder), [props.stamps]);
  const imageRect = useMemo(
    () => getImageRect(props.imageTransform, props.width, props.height),
    [props.height, props.imageTransform, props.width]
  );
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

  const isImageDragMode = props.selectedTool === "crop" && props.cropInteractionMode === "image" && Boolean(crop);
  const canResizeSelectedElement = props.selectedTool === "select" && !props.previewMode;
  const previewWidth = props.previewWidth ?? props.width;
  const previewHeight = props.previewHeight ?? props.height;
  const contentWidth = props.previewMode ? Math.max(props.width, previewWidth) : props.width;
  const contentHeight = props.previewMode ? Math.max(props.height, previewHeight) : props.height;

  return (
    <div className="canvas-wrap">
      <div style={{ position: "relative", width: contentWidth, height: contentHeight }}>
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
          if (imageDragStart) {
            const pointer = event.target.getStage()?.getPointerPosition();
            if (!pointer) {
              return;
            }
            props.onImageTransformChange({
              ...imageDragStart.imageTransform,
              offsetX: imageDragStart.imageTransform.offsetX + (pointer.x - imageDragStart.pointerX),
              offsetY: imageDragStart.imageTransform.offsetY + (pointer.y - imageDragStart.pointerY),
            });
            return;
          }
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
          if (imageDragStart) {
            setImageDragStart(null);
            props.onImageTransformChangeCommitted();
            return;
          }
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
          <Rect x={0} y={0} width={props.width} height={props.height} fill={props.canvasBackgroundColor} />
          {underImageEffects.map((effect) => (
            <ConcentrationLineNode
              key={effect.id}
              effect={effect}
              selected={props.selectedElementId === effect.id}
              canResize={canResizeSelectedElement}
              onSelect={() => props.onSelectElement(effect.id)}
              onMove={(patch) => props.onMoveEffect(effect.id, patch)}
              onResize={(patch) => props.onMoveEffect(effect.id, patch)}
            />
          ))}
          {sourceImage && showSourceLayer ? (
            <KonvaImage
              image={sourceImage}
              x={imageRect.x}
              y={imageRect.y}
              width={imageRect.width}
              height={imageRect.height}
              filters={props.blurStrength > 0 ? [Konva.Filters.Blur] : []}
              blurRadius={props.blurStrength}
            />
          ) : null}
          {cutoutImage ? (
            <KonvaImage image={cutoutImage} x={imageRect.x} y={imageRect.y} width={imageRect.width} height={imageRect.height} />
          ) : null}
          {overImageEffects.map((effect) => (
            <ConcentrationLineNode
              key={effect.id}
              effect={effect}
              selected={props.selectedElementId === effect.id}
              canResize={canResizeSelectedElement}
              onSelect={() => props.onSelectElement(effect.id)}
              onMove={(patch) => props.onMoveEffect(effect.id, patch)}
              onResize={(patch) => props.onMoveEffect(effect.id, patch)}
            />
          ))}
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
          {underStampEffects.map((effect) => (
            <ConcentrationLineNode
              key={effect.id}
              effect={effect}
              selected={props.selectedElementId === effect.id}
              canResize={canResizeSelectedElement}
              onSelect={() => props.onSelectElement(effect.id)}
              onMove={(patch) => props.onMoveEffect(effect.id, patch)}
              onResize={(patch) => props.onMoveEffect(effect.id, patch)}
            />
          ))}

          {sortedTexts.map((text) => (
            <CanvasTextElement
              key={text.id}
              text={text}
              selected={props.selectedElementId === text.id}
              canResize={canResizeSelectedElement}
              onSelect={() => props.onSelectElement(text.id)}
              onMove={(patch) => props.onMoveText(text.id, patch)}
              onResize={(patch) => props.onMoveText(text.id, patch)}
            />
          ))}

          {sortedStamps.map((stamp) => (
            <CanvasStampElement
              key={stamp.id}
              stamp={stamp}
              image={stampImages[stamp.id]}
              selected={props.selectedElementId === stamp.id}
              canResize={canResizeSelectedElement}
              onSelect={() => props.onSelectElement(stamp.id)}
              onMove={(patch) => props.onMoveStamp(stamp.id, patch)}
              onResize={(patch) => props.onMoveStamp(stamp.id, patch)}
            />
          ))}

          {!props.previewMode && crop ? (
            <>
              <Rect x={0} y={0} width={props.width} height={crop.y} fill="rgba(20,33,61,0.56)" listening={false} name={EXPORT_GUIDE_NAME} />
              <Rect x={0} y={crop.y} width={crop.x} height={crop.height} fill="rgba(20,33,61,0.56)" listening={false} name={EXPORT_GUIDE_NAME} />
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
                draggable={props.selectedTool === "crop" && props.cropInteractionMode === "frame"}
                fill="rgba(255,255,255,0.001)"
                listening={props.selectedTool === "crop" && props.cropInteractionMode === "frame"}
                dragBoundFunc={(position) => ({
                  x: Math.max(0, Math.min(position.x, props.width - crop.width)),
                  y: Math.max(0, Math.min(position.y, props.height - crop.height)),
                })}
                onMouseEnter={(event) => setCursor(event.target.getStage(), "move")}
                onMouseLeave={(event) => setCursor(event.target.getStage(), "default")}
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
              {isImageDragMode ? (
                <Rect
                  x={crop.x}
                  y={crop.y}
                  width={crop.width}
                  height={crop.height}
                  fill="rgba(255,255,255,0.001)"
                  onMouseEnter={(event) => setCursor(event.target.getStage(), "grab")}
                  onMouseLeave={(event) => setCursor(event.target.getStage(), imageDragStart ? "grabbing" : "default")}
                  onMouseDown={(event) => {
                    const pointer = event.target.getStage()?.getPointerPosition();
                    if (!pointer) {
                      return;
                    }
                    setImageDragStart({
                      pointerX: pointer.x,
                      pointerY: pointer.y,
                      imageTransform: props.imageTransform,
                    });
                    setCursor(event.target.getStage(), "grabbing");
                  }}
                />
              ) : null}
              {!props.activePreset && props.selectedTool === "crop"
                ? RESIZE_HANDLES.map((handle) => {
                    const position = handle.position(crop);
                    return (
                      <Rect
                        key={handle.direction}
                        x={position.x}
                        y={position.y}
                        width={HANDLE_SIZE}
                        height={HANDLE_SIZE}
                        offsetX={HANDLE_SIZE / 2}
                        offsetY={HANDLE_SIZE / 2}
                        fill="#f8fafc"
                        stroke="#204e4a"
                        strokeWidth={2}
                        cornerRadius={4}
                        draggable
                        name={EXPORT_GUIDE_NAME}
                        onMouseEnter={(event) => setCursor(event.target.getStage(), handle.cursor)}
                        onMouseLeave={(event) => setCursor(event.target.getStage(), "default")}
                        onDragMove={(event) => {
                          const pointer = event.target.getStage()?.getPointerPosition();
                          if (!pointer) {
                            return;
                          }
                          props.onCropChange(
                            resizeCropRect({
                              crop,
                              direction: handle.direction,
                              pointerX: pointer.x,
                              pointerY: pointer.y,
                              canvasWidth: props.width,
                              canvasHeight: props.height,
                            })
                          );
                        }}
                        onDragEnd={(event) => {
                          const pointer = event.target.getStage()?.getPointerPosition();
                          if (!pointer) {
                            return;
                          }
                          props.onCropChange(
                            resizeCropRect({
                              crop,
                              direction: handle.direction,
                              pointerX: pointer.x,
                              pointerY: pointer.y,
                              canvasWidth: props.width,
                              canvasHeight: props.height,
                            })
                          );
                          props.onCropChangeCommitted();
                        }}
                      />
                    );
                  })
                : null}
            </>
          ) : null}
          {props.selectedElementId ? <Circle x={20} y={20} radius={6} fill="#ef476f" name={EXPORT_UI_NAME} /> : null}
        </Layer>
      </Stage>
        {props.previewMode ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              padding: 12,
              background: "rgba(247, 243, 234, 0.96)",
            }}
          >
            <div
              className="panel"
              style={{
                width: previewWidth,
                minHeight: previewHeight,
                padding: 12,
                borderRadius: 18,
              }}
            >
              <p className="muted" style={{ margin: "0 0 8px" }}>
                保存結果のプレビュー
              </p>
              {props.previewLoading ? <p className="muted" style={{ margin: 0 }}>生成中...</p> : null}
              {!props.previewLoading && props.previewError ? <p className="muted" style={{ margin: 0 }}>{props.previewError}</p> : null}
              {!props.previewLoading && !props.previewError && props.previewImageUrl ? (
                <img
                  src={props.previewImageUrl}
                  alt="保存プレビュー"
                  width={previewWidth}
                  height={previewHeight}
                  style={{ display: "block", width: previewWidth, height: previewHeight }}
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
