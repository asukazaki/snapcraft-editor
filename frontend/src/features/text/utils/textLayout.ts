import { TextBackgroundStyle } from "../../../shared/constants/textStyles";

export const TEXT_BACKGROUND_PADDING = 18;
export const TEXT_BACKGROUND_CORNER_RADIUS = 18;
export const TEXT_BACKGROUND_STROKE = "rgba(20, 33, 61, 0.18)";
export const TEXT_POINTER_WIDTH = 20;
export const TEXT_POINTER_HEIGHT = 16;
export const TEXT_LINE_HEIGHT = 1.2;

export type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export function getSpeechBubbleBodyRect(style: TextBackgroundStyle, width: number, height: number): Rect {
  switch (style) {
    case "bubble-up":
      return { x: 0, y: TEXT_POINTER_HEIGHT, width, height: Math.max(height - TEXT_POINTER_HEIGHT, 1) };
    case "bubble-right":
      return { x: 0, y: 0, width: Math.max(width - TEXT_POINTER_HEIGHT, 1), height };
    case "bubble-down":
      return { x: 0, y: 0, width, height: Math.max(height - TEXT_POINTER_HEIGHT, 1) };
    case "bubble-left":
      return { x: TEXT_POINTER_HEIGHT, y: 0, width: Math.max(width - TEXT_POINTER_HEIGHT, 1), height };
    default:
      return { x: 0, y: 0, width, height };
  }
}

export function getTextInnerRect(style: TextBackgroundStyle, width: number, height: number): Rect {
  if (style === "none") {
    return { x: 0, y: 0, width: Math.max(width, 1), height: Math.max(height, 1) };
  }

  const bodyRect = getSpeechBubbleBodyRect(style, width, height);

  return {
    x: bodyRect.x + TEXT_BACKGROUND_PADDING,
    y: bodyRect.y + TEXT_BACKGROUND_PADDING,
    width: Math.max(bodyRect.width - TEXT_BACKGROUND_PADDING * 2, 1),
    height: Math.max(bodyRect.height - TEXT_BACKGROUND_PADDING * 2, 1),
  };
}

export function buildVerticalTextColumns(content: string, maxRows: number): string[] {
  const safeRows = Math.max(maxRows, 1);
  const paragraphs = content.split("\n");
  const columns: string[] = [];

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const chars = Array.from(paragraph);
    if (chars.length === 0) {
      columns.push("");
    }

    for (let index = 0; index < chars.length; index += safeRows) {
      columns.push(chars.slice(index, index + safeRows).join("\n"));
    }

    if (paragraphIndex < paragraphs.length - 1) {
      columns.push("");
    }
  });

  return columns.length > 0 ? columns : [""];
}
