import { useEffect, useMemo, useState } from "react";
import Konva from "konva";
import { Group, Image as KonvaImage, Rect, Shape, Text } from "react-konva";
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

type CanvasTextElementProps = {
  text: TextElement;
  selected: boolean;
  onSelect: () => void;
  onMove: (patch: Pick<TextElement, "x" | "y">) => void;
};

export const EXPORT_UI_NAME = "export-ui";

const speechBubbleStyles = new Set<TextElement["backgroundStyle"]>(["bubble-up", "bubble-right", "bubble-down", "bubble-left"]);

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

export function CanvasTextElement({ text, selected, onSelect, onMove }: CanvasTextElementProps) {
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

  return (
    <Group
      x={text.x}
      y={text.y}
      rotation={text.rotation}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={(event) => onMove({ x: event.target.x(), y: event.target.y() })}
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

      {selected ? (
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
  );
}
