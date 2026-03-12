import jaggedBurstUrl from "../../assets/bubbles/fukidesign/jagged-burst.svg";
import jaggedBurstRaw from "../../assets/bubbles/fukidesign/jagged-burst.svg?raw";
import jaggedHanddrawnUrl from "../../assets/bubbles/fukidesign/jagged-handdrawn.svg";
import jaggedHanddrawnRaw from "../../assets/bubbles/fukidesign/jagged-handdrawn.svg?raw";
import jaggedSquareUrl from "../../assets/bubbles/fukidesign/jagged-square.svg";
import jaggedSquareRaw from "../../assets/bubbles/fukidesign/jagged-square.svg?raw";
import jaggedStarUrl from "../../assets/bubbles/fukidesign/jagged-star.svg";
import jaggedStarRaw from "../../assets/bubbles/fukidesign/jagged-star.svg?raw";
import thoughtClassicUrl from "../../assets/bubbles/fukidesign/thought-classic.svg";
import thoughtClassicRaw from "../../assets/bubbles/fukidesign/thought-classic.svg?raw";
import thoughtRoundUrl from "../../assets/bubbles/fukidesign/thought-round.svg";
import thoughtRoundRaw from "../../assets/bubbles/fukidesign/thought-round.svg?raw";
import thoughtRoundedSoftUrl from "../../assets/bubbles/fukidesign/thought-rounded-soft.svg";
import thoughtRoundedSoftRaw from "../../assets/bubbles/fukidesign/thought-rounded-soft.svg?raw";
import thoughtWaveUrl from "../../assets/bubbles/fukidesign/thought-wave.svg";
import thoughtWaveRaw from "../../assets/bubbles/fukidesign/thought-wave.svg?raw";

export type ImageTextBackgroundStyle =
  | "thought-classic"
  | "thought-round"
  | "thought-wave"
  | "thought-rounded-soft"
  | "jagged-burst"
  | "jagged-star"
  | "jagged-square"
  | "jagged-handdrawn";

export type TextBackgroundStyle =
  | "none"
  | "box"
  | "bubble-up"
  | "bubble-right"
  | "bubble-down"
  | "bubble-left"
  | ImageTextBackgroundStyle;

export type TextWritingMode = "horizontal" | "vertical";

export const DEFAULT_TEXT_BOX_WIDTH_PX = 220;
export const DEFAULT_TEXT_BOX_HEIGHT_PX = 140;

export const TEXT_FONT_PRESETS = [
  {
    id: "gothic",
    label: "標準ゴシック",
    fontFamily: '"Hiragino Sans", "Yu Gothic", sans-serif',
  },
  {
    id: "rounded",
    label: "丸ゴシック",
    fontFamily: '"Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif',
  },
  {
    id: "mincho",
    label: "明朝",
    fontFamily: '"Hiragino Mincho ProN", "Yu Mincho", serif',
  },
  {
    id: "mono",
    label: "等幅",
    fontFamily: '"SFMono-Regular", "Menlo", "Consolas", monospace',
  },
] as const;

export const DEFAULT_TEXT_FONT_FAMILY = TEXT_FONT_PRESETS[0].fontFamily;

export const TEXT_WRITING_MODE_OPTIONS: Array<{ value: TextWritingMode; label: string }> = [
  { value: "horizontal", label: "横書き" },
  { value: "vertical", label: "縦書き" },
];

type ImageTextBackgroundOption = {
  value: ImageTextBackgroundStyle;
  label: string;
  imageUrl: string;
  svgMarkup: string;
  sourceUrl: string;
};

export const IMAGE_TEXT_BACKGROUND_OPTIONS: ImageTextBackgroundOption[] = [
  {
    value: "thought-classic",
    label: "考え クラシック",
    imageUrl: thoughtClassicUrl,
    svgMarkup: thoughtClassicRaw,
    sourceUrl: "https://fukidesign.com/e1437/",
  },
  {
    value: "thought-round",
    label: "考え まる",
    imageUrl: thoughtRoundUrl,
    svgMarkup: thoughtRoundRaw,
    sourceUrl: "https://fukidesign.com/e1540/",
  },
  {
    value: "thought-wave",
    label: "考え 波",
    imageUrl: thoughtWaveUrl,
    svgMarkup: thoughtWaveRaw,
    sourceUrl: "https://fukidesign.com/e1527/",
  },
  {
    value: "thought-rounded-soft",
    label: "考え 角丸",
    imageUrl: thoughtRoundedSoftUrl,
    svgMarkup: thoughtRoundedSoftRaw,
    sourceUrl: "https://fukidesign.com/e1560/",
  },
  {
    value: "jagged-burst",
    label: "ギザギザ バースト",
    imageUrl: jaggedBurstUrl,
    svgMarkup: jaggedBurstRaw,
    sourceUrl: "https://fukidesign.com/e1398/",
  },
  {
    value: "jagged-star",
    label: "ギザギザ 星",
    imageUrl: jaggedStarUrl,
    svgMarkup: jaggedStarRaw,
    sourceUrl: "https://fukidesign.com/e1395/",
  },
  {
    value: "jagged-square",
    label: "ギザギザ 四角",
    imageUrl: jaggedSquareUrl,
    svgMarkup: jaggedSquareRaw,
    sourceUrl: "https://fukidesign.com/e1391/",
  },
  {
    value: "jagged-handdrawn",
    label: "ギザギザ 手書き",
    imageUrl: jaggedHanddrawnUrl,
    svgMarkup: jaggedHanddrawnRaw,
    sourceUrl: "https://fukidesign.com/e1394/",
  },
];

export const IMAGE_TEXT_BACKGROUND_MAP = Object.fromEntries(
  IMAGE_TEXT_BACKGROUND_OPTIONS.map((option) => [option.value, option])
) as Record<ImageTextBackgroundStyle, ImageTextBackgroundOption>;

export const TEXT_BACKGROUND_OPTIONS: Array<{ value: TextBackgroundStyle; label: string }> = [
  { value: "none", label: "なし" },
  { value: "box", label: "背景ボックス" },
  { value: "bubble-up", label: "吹き出し上" },
  { value: "bubble-right", label: "吹き出し右" },
  { value: "bubble-down", label: "吹き出し下" },
  { value: "bubble-left", label: "吹き出し左" },
  ...IMAGE_TEXT_BACKGROUND_OPTIONS.map((option) => ({ value: option.value, label: option.label })),
];

export function normalizeTextDecoration(input: {
  fontFamily?: string;
  backgroundStyle?: TextBackgroundStyle;
  backgroundColor?: string | null;
  writingMode?: TextWritingMode;
  boxWidthPx?: number;
  boxHeightPx?: number;
}) {
  return {
    fontFamily: input.fontFamily ?? DEFAULT_TEXT_FONT_FAMILY,
    backgroundStyle: input.backgroundStyle ?? "none",
    backgroundColor: input.backgroundColor ?? null,
    writingMode: input.writingMode ?? "horizontal",
    boxWidthPx: input.boxWidthPx ?? DEFAULT_TEXT_BOX_WIDTH_PX,
    boxHeightPx: input.boxHeightPx ?? DEFAULT_TEXT_BOX_HEIGHT_PX,
  };
}

export function isImageTextBackgroundStyle(style: TextBackgroundStyle): style is ImageTextBackgroundStyle {
  return style in IMAGE_TEXT_BACKGROUND_MAP;
}

export function supportsTextBackgroundColor(style: TextBackgroundStyle): boolean {
  return style !== "none";
}
