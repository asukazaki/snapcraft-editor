import { useEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { Group, Image as KonvaImage, Rect, Shape, Text, Transformer } from "react-konva";
import { TextElement } from "../../../app/store/editorStore";
import { IMAGE_TEXT_BACKGROUND_MAP, isImageTextBackgroundStyle, supportsTextBackgroundColor } from "../../../shared/constants/textStyles";
import {
  TEXT_BACKGROUND_CORNER_RADIUS,
  TEXT_BACKGROUND_STROKE,
  TEXT_LINE_HEIGHT,
  TEXT_POINTER_WIDTH,
  buildVerticalTextColumns,
  getSpeechBubbleBodyRect,
  getTextInnerRect,
} from "../../text/utils/textLayout";
import { normalizeResizedTextFrame } from "../utils/elementTransform";

type CanvasTextElementProps = {
  text: TextElement;
  selected: boolean;
  canResize: boolean;
  onSelect: () => void;
  onMove: (patch: Pick<TextElement, "x" | "y">) => void;
  onResize: (patch: Pick<TextElement, "x" | "y" | "boxWidthPx" | "boxHeightPx">) => void;
};

export const EXPORT_UI_NAME = "export-ui";

const speechBubbleStyles = new Set<TextElement["backgroundStyle"]>(["bubble-up", "bubble-right", "bubble-down", "bubble-left"]);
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

function buildColoredSvgDataUrl(svgMarkup: string, fillColor: string) {
  const coloredSvg = svgMarkup.replace(/#FFFFFF/gi, fillColor);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(coloredSvg)}`;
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

function drawRoundedRect(context: Konva.Context, x: number, y: number, width: number, height: number, radius: number) {
  const safeRadius = Math.min(radius, width / 2, height / 2);

  context.moveTo(x + safeRadius, y);
  context.lineTo(x + width - safeRadius, y);
  context.arcTo(x + width, y, x + width, y + safeRadius, safeRadius);
  context.lineTo(x + width, y + height - safeRadius);
  context.arcTo(x + width, y + height, x + width - safeRadius, y + height, safeRadius);
  context.lineTo(x + safeRadius, y + height);
  context.arcTo(x, y + height, x, y + height - safeRadius, safeRadius);
  context.lineTo(x, y + safeRadius);
  context.arcTo(x, y, x + safeRadius, y, safeRadius);
}

function BubbleShape({ text }: { text: TextElement }) {
  const bodyRect = getSpeechBubbleBodyRect(text.backgroundStyle, text.boxWidthPx, text.boxHeightPx);

  return (
    <Shape
      fill={text.backgroundColor ?? "#ffffff"}
      stroke={TEXT_BACKGROUND_STROKE}
      strokeWidth={1}
      sceneFunc={(context, shape) => {
        context.beginPath();
        drawRoundedRect(context, bodyRect.x, bodyRect.y, bodyRect.width, bodyRect.height, TEXT_BACKGROUND_CORNER_RADIUS);
        context.closePath();

        switch (text.backgroundStyle) {
          case "bubble-up":
            context.moveTo(text.boxWidthPx / 2 - TEXT_POINTER_WIDTH / 2, bodyRect.y);
            context.lineTo(text.boxWidthPx / 2, 0);
            context.lineTo(text.boxWidthPx / 2 + TEXT_POINTER_WIDTH / 2, bodyRect.y);
            context.closePath();
            break;
          case "bubble-right":
            context.moveTo(bodyRect.width, text.boxHeightPx / 2 - TEXT_POINTER_WIDTH / 2);
            context.lineTo(text.boxWidthPx, text.boxHeightPx / 2);
            context.lineTo(bodyRect.width, text.boxHeightPx / 2 + TEXT_POINTER_WIDTH / 2);
            context.closePath();
            break;
          case "bubble-down":
            context.moveTo(text.boxWidthPx / 2 - TEXT_POINTER_WIDTH / 2, bodyRect.height);
            context.lineTo(text.boxWidthPx / 2, text.boxHeightPx);
            context.lineTo(text.boxWidthPx / 2 + TEXT_POINTER_WIDTH / 2, bodyRect.height);
            context.closePath();
            break;
          case "bubble-left":
            context.moveTo(bodyRect.x, text.boxHeightPx / 2 - TEXT_POINTER_WIDTH / 2);
            context.lineTo(0, text.boxHeightPx / 2);
            context.lineTo(bodyRect.x, text.boxHeightPx / 2 + TEXT_POINTER_WIDTH / 2);
            context.closePath();
            break;
          default:
            break;
        }

        context.fillStrokeShape(shape);
      }}
    />
  );
}

function VerticalTextContent({ text, innerRect }: { text: TextElement; innerRect: ReturnType<typeof getTextInnerRect> }) {
  const rowPitch = text.fontSize * TEXT_LINE_HEIGHT;
  const columnPitch = text.fontSize * 1.1;
  const maxRows = Math.max(Math.floor(innerRect.height / rowPitch), 1);
  const columns = useMemo(() => buildVerticalTextColumns(text.content, maxRows), [maxRows, text.content]);

  return (
    <Group clipX={innerRect.x} clipY={innerRect.y} clipWidth={innerRect.width} clipHeight={innerRect.height} listening={false}>
      {columns.map((column, index) =>
        column.length > 0 ? (
          <Text
            key={`${text.id}_col_${index}`}
            x={innerRect.x + innerRect.width - columnPitch * (index + 1)}
            y={innerRect.y}
            width={columnPitch}
            height={innerRect.height}
            text={column}
            fontSize={text.fontSize}
            lineHeight={TEXT_LINE_HEIGHT}
            fontFamily={text.fontFamily}
            fill={text.fontColor}
            align="center"
            listening={false}
          />
        ) : null
      )}
    </Group>
  );
}

export function CanvasTextElement({ text, selected, canResize, onSelect, onMove, onResize }: CanvasTextElementProps) {
  const groupRef = useRef<Konva.Group | null>(null);
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const imageDefinition = isImageTextBackgroundStyle(text.backgroundStyle) ? IMAGE_TEXT_BACKGROUND_MAP[text.backgroundStyle] : null;
  const imageSource = useMemo(() => {
    if (!imageDefinition) {
      return undefined;
    }
    if (!text.backgroundColor || !supportsTextBackgroundColor(text.backgroundStyle)) {
      return imageDefinition.imageUrl;
    }
    return buildColoredSvgDataUrl(imageDefinition.svgMarkup, text.backgroundColor);
  }, [imageDefinition, text.backgroundColor]);
  const backgroundImage = useImageElement(imageSource);
  const innerRect = getTextInnerRect(text.backgroundStyle, text.boxWidthPx, text.boxHeightPx);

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
        x={text.x}
        y={text.y}
        rotation={text.rotation}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(event) => onMove({ x: event.target.x(), y: event.target.y() })}
        onTransformEnd={() => {
          const node = groupRef.current;
          if (!node) {
            return;
          }
          const patch = normalizeResizedTextFrame({
            x: node.x(),
            y: node.y(),
            boxWidthPx: text.boxWidthPx,
            boxHeightPx: text.boxHeightPx,
            scaleX: node.scaleX(),
            scaleY: node.scaleY(),
          });
          node.scaleX(1);
          node.scaleY(1);
          onResize(patch);
        }}
      >
        <Rect x={0} y={0} width={text.boxWidthPx} height={text.boxHeightPx} fill="rgba(255,255,255,0.001)" />

        {text.backgroundStyle === "box" ? (
          <Rect
            x={0}
            y={0}
            width={text.boxWidthPx}
            height={text.boxHeightPx}
            fill={text.backgroundColor ?? "#ffffff"}
            stroke={TEXT_BACKGROUND_STROKE}
            strokeWidth={1}
            cornerRadius={TEXT_BACKGROUND_CORNER_RADIUS}
          />
        ) : null}

        {speechBubbleStyles.has(text.backgroundStyle) ? <BubbleShape text={text} /> : null}

        {imageDefinition && backgroundImage ? (
          <KonvaImage image={backgroundImage} x={0} y={0} width={text.boxWidthPx} height={text.boxHeightPx} listening={false} />
        ) : null}

        {text.writingMode === "vertical" ? (
          <VerticalTextContent text={text} innerRect={innerRect} />
        ) : (
          <Group clipX={innerRect.x} clipY={innerRect.y} clipWidth={innerRect.width} clipHeight={innerRect.height} listening={false}>
            <Text
              x={innerRect.x}
              y={innerRect.y}
              width={innerRect.width}
              height={innerRect.height}
              text={text.content}
              fontSize={text.fontSize}
              lineHeight={TEXT_LINE_HEIGHT}
              fontFamily={text.fontFamily}
              fill={text.fontColor}
              wrap="char"
              align="center"
              verticalAlign="middle"
              listening={false}
            />
          </Group>
        )}

        {selected && !canResize ? (
          <Rect
            x={0}
            y={0}
            width={text.boxWidthPx}
            height={text.boxHeightPx}
            stroke="#2563eb"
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
          borderStroke="#2563eb"
          borderStrokeWidth={1.5}
          borderDash={[8, 4]}
          anchorSize={14}
          anchorCornerRadius={4}
          anchorFill="#ffffff"
          anchorStroke="#2563eb"
          anchorStrokeWidth={2}
          name={EXPORT_UI_NAME}
        />
      ) : null}
    </>
  );
}
