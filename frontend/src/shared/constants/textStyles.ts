import burstRecommendUrl from "../../assets/bubbles/fukidesign/burst-recommend.svg";
import burstRecommendRaw from "../../assets/bubbles/fukidesign/burst-recommend.svg?raw";
import burstWideUrl from "../../assets/bubbles/fukidesign/burst-wide.svg";
import burstWideRaw from "../../assets/bubbles/fukidesign/burst-wide.svg?raw";
import circleClassicUrl from "../../assets/bubbles/fukidesign/circle-classic.svg";
import circleClassicRaw from "../../assets/bubbles/fukidesign/circle-classic.svg?raw";
import circleHanddrawnUrl from "../../assets/bubbles/fukidesign/circle-handdrawn.svg";
import circleHanddrawnRaw from "../../assets/bubbles/fukidesign/circle-handdrawn.svg?raw";
import cloudClassicUrl from "../../assets/bubbles/fukidesign/cloud-classic.svg";
import cloudClassicRaw from "../../assets/bubbles/fukidesign/cloud-classic.svg?raw";
import cloudRoundUrl from "../../assets/bubbles/fukidesign/cloud-round.svg";
import cloudRoundRaw from "../../assets/bubbles/fukidesign/cloud-round.svg?raw";
import jaggedBurstUrl from "../../assets/bubbles/fukidesign/jagged-burst.svg";
import jaggedBurstRaw from "../../assets/bubbles/fukidesign/jagged-burst.svg?raw";
import jaggedHanddrawnUrl from "../../assets/bubbles/fukidesign/jagged-handdrawn.svg";
import jaggedHanddrawnRaw from "../../assets/bubbles/fukidesign/jagged-handdrawn.svg?raw";
import jaggedSquareUrl from "../../assets/bubbles/fukidesign/jagged-square.svg";
import jaggedSquareRaw from "../../assets/bubbles/fukidesign/jagged-square.svg?raw";
import jaggedStarUrl from "../../assets/bubbles/fukidesign/jagged-star.svg";
import jaggedStarRaw from "../../assets/bubbles/fukidesign/jagged-star.svg?raw";
import lineDirectUrl from "../../assets/bubbles/fukidesign/line-direct.svg";
import lineDirectRaw from "../../assets/bubbles/fukidesign/line-direct.svg?raw";
import lineDirectSoftUrl from "../../assets/bubbles/fukidesign/line-direct-soft.svg";
import lineDirectSoftRaw from "../../assets/bubbles/fukidesign/line-direct-soft.svg?raw";
import polygonHexUrl from "../../assets/bubbles/fukidesign/polygon-hex.svg";
import polygonHexRaw from "../../assets/bubbles/fukidesign/polygon-hex.svg?raw";
import polygonPopUrl from "../../assets/bubbles/fukidesign/polygon-pop.svg";
import polygonPopRaw from "../../assets/bubbles/fukidesign/polygon-pop.svg?raw";
import rectHanddrawnUrl from "../../assets/bubbles/fukidesign/rect-handdrawn.svg";
import rectHanddrawnRaw from "../../assets/bubbles/fukidesign/rect-handdrawn.svg?raw";
import rectSoftUrl from "../../assets/bubbles/fukidesign/rect-soft.svg";
import rectSoftRaw from "../../assets/bubbles/fukidesign/rect-soft.svg?raw";
import shockWriggleBoldUrl from "../../assets/bubbles/fukidesign/shock-wriggle-bold.svg";
import shockWriggleBoldRaw from "../../assets/bubbles/fukidesign/shock-wriggle-bold.svg?raw";
import shockWriggleUrl from "../../assets/bubbles/fukidesign/shock-wriggle.svg";
import shockWriggleRaw from "../../assets/bubbles/fukidesign/shock-wriggle.svg?raw";
import thoughtClassicUrl from "../../assets/bubbles/fukidesign/thought-classic.svg";
import thoughtClassicRaw from "../../assets/bubbles/fukidesign/thought-classic.svg?raw";
import thoughtRoundUrl from "../../assets/bubbles/fukidesign/thought-round.svg";
import thoughtRoundRaw from "../../assets/bubbles/fukidesign/thought-round.svg?raw";
import thoughtRoundedSoftUrl from "../../assets/bubbles/fukidesign/thought-rounded-soft.svg";
import thoughtRoundedSoftRaw from "../../assets/bubbles/fukidesign/thought-rounded-soft.svg?raw";
import thoughtWaveUrl from "../../assets/bubbles/fukidesign/thought-wave.svg";
import thoughtWaveRaw from "../../assets/bubbles/fukidesign/thought-wave.svg?raw";

export type ImageTextBackgroundStyle =
  | "circle-classic"
  | "circle-handdrawn"
  | "rect-soft"
  | "rect-handdrawn"
  | "cloud-classic"
  | "cloud-round"
  | "polygon-pop"
  | "polygon-hex"
  | "burst-wide"
  | "burst-recommend"
  | "thought-classic"
  | "thought-round"
  | "thought-wave"
  | "thought-rounded-soft"
  | "jagged-burst"
  | "jagged-star"
  | "jagged-square"
  | "jagged-handdrawn"
  | "shock-wriggle"
  | "shock-wriggle-bold"
  | "line-direct"
  | "line-direct-soft";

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
  {
    id: "zen-maru",
    label: "Zen Maru Gothic",
    fontFamily: '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif',
  },
  {
    id: "mplus-rounded",
    label: "M PLUS Rounded",
    fontFamily: '"M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif',
  },
  {
    id: "yusei",
    label: "Yusei Magic",
    fontFamily: '"Yusei Magic", "Hiragino Sans", sans-serif',
  },
  {
    id: "rocknroll",
    label: "RocknRoll One",
    fontFamily: '"RocknRoll One", "Hiragino Sans", sans-serif',
  },
  {
    id: "kaisei",
    label: "Kaisei Decol",
    fontFamily: '"Kaisei Decol", "Hiragino Mincho ProN", serif',
  },
  {
    id: "shippori",
    label: "Shippori Mincho",
    fontFamily: '"Shippori Mincho", "Hiragino Mincho ProN", serif',
  },
  {
    id: "dot",
    label: "DotGothic16",
    fontFamily: '"DotGothic16", "MS Gothic", monospace',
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
  groupLabel: string;
  imageUrl: string;
  svgMarkup: string;
  sourceUrl: string;
};

export const IMAGE_TEXT_BACKGROUND_OPTIONS: ImageTextBackgroundOption[] = [
  {
    value: "circle-classic",
    label: "スタンダード丸",
    groupLabel: "丸・楕円",
    imageUrl: circleClassicUrl,
    svgMarkup: circleClassicRaw,
    sourceUrl: "https://fukidesign.com/e1464/",
  },
  {
    value: "circle-handdrawn",
    label: "手書き楕円",
    groupLabel: "丸・楕円",
    imageUrl: circleHanddrawnUrl,
    svgMarkup: circleHanddrawnRaw,
    sourceUrl: "https://fukidesign.com/e1474/",
  },
  {
    value: "rect-soft",
    label: "ゆる角丸",
    groupLabel: "四角",
    imageUrl: rectSoftUrl,
    svgMarkup: rectSoftRaw,
    sourceUrl: "https://fukidesign.com/e1547/",
  },
  {
    value: "rect-handdrawn",
    label: "手書き長方形",
    groupLabel: "四角",
    imageUrl: rectHanddrawnUrl,
    svgMarkup: rectHanddrawnRaw,
    sourceUrl: "https://fukidesign.com/e1420/",
  },
  {
    value: "cloud-classic",
    label: "モコモコ定番",
    groupLabel: "モコモコ",
    imageUrl: cloudClassicUrl,
    svgMarkup: cloudClassicRaw,
    sourceUrl: "https://fukidesign.com/e1473/",
  },
  {
    value: "cloud-round",
    label: "モコモコ丸",
    groupLabel: "モコモコ",
    imageUrl: cloudRoundUrl,
    svgMarkup: cloudRoundRaw,
    sourceUrl: "https://fukidesign.com/e1467/",
  },
  {
    value: "polygon-pop",
    label: "ポップ多角形",
    groupLabel: "多角形",
    imageUrl: polygonPopUrl,
    svgMarkup: polygonPopRaw,
    sourceUrl: "https://fukidesign.com/e1175/",
  },
  {
    value: "polygon-hex",
    label: "六角ワイド",
    groupLabel: "多角形",
    imageUrl: polygonHexUrl,
    svgMarkup: polygonHexRaw,
    sourceUrl: "https://fukidesign.com/e1097/",
  },
  {
    value: "burst-wide",
    label: "ワイド爆発",
    groupLabel: "爆発",
    imageUrl: burstWideUrl,
    svgMarkup: burstWideRaw,
    sourceUrl: "https://fukidesign.com/e1213/",
  },
  {
    value: "burst-recommend",
    label: "おすすめ爆発",
    groupLabel: "爆発",
    imageUrl: burstRecommendUrl,
    svgMarkup: burstRecommendRaw,
    sourceUrl: "https://fukidesign.com/e1460/",
  },
  {
    value: "thought-classic",
    label: "考え クラシック",
    groupLabel: "思考",
    imageUrl: thoughtClassicUrl,
    svgMarkup: thoughtClassicRaw,
    sourceUrl: "https://fukidesign.com/e1437/",
  },
  {
    value: "thought-round",
    label: "考え まる",
    groupLabel: "思考",
    imageUrl: thoughtRoundUrl,
    svgMarkup: thoughtRoundRaw,
    sourceUrl: "https://fukidesign.com/e1540/",
  },
  {
    value: "thought-wave",
    label: "考え 波",
    groupLabel: "思考",
    imageUrl: thoughtWaveUrl,
    svgMarkup: thoughtWaveRaw,
    sourceUrl: "https://fukidesign.com/e1527/",
  },
  {
    value: "thought-rounded-soft",
    label: "考え 角丸",
    groupLabel: "思考",
    imageUrl: thoughtRoundedSoftUrl,
    svgMarkup: thoughtRoundedSoftRaw,
    sourceUrl: "https://fukidesign.com/e1560/",
  },
  {
    value: "jagged-burst",
    label: "ギザギザ バースト",
    groupLabel: "ギザギザ",
    imageUrl: jaggedBurstUrl,
    svgMarkup: jaggedBurstRaw,
    sourceUrl: "https://fukidesign.com/e1398/",
  },
  {
    value: "jagged-star",
    label: "ギザギザ 星",
    groupLabel: "ギザギザ",
    imageUrl: jaggedStarUrl,
    svgMarkup: jaggedStarRaw,
    sourceUrl: "https://fukidesign.com/e1395/",
  },
  {
    value: "jagged-square",
    label: "ギザギザ 四角",
    groupLabel: "ギザギザ",
    imageUrl: jaggedSquareUrl,
    svgMarkup: jaggedSquareRaw,
    sourceUrl: "https://fukidesign.com/e1391/",
  },
  {
    value: "jagged-handdrawn",
    label: "ギザギザ 手書き",
    groupLabel: "ギザギザ",
    imageUrl: jaggedHanddrawnUrl,
    svgMarkup: jaggedHanddrawnRaw,
    sourceUrl: "https://fukidesign.com/e1394/",
  },
  {
    value: "shock-wriggle",
    label: "ゲジゲジ細",
    groupLabel: "心の声",
    imageUrl: shockWriggleUrl,
    svgMarkup: shockWriggleRaw,
    sourceUrl: "https://fukidesign.com/e1049/",
  },
  {
    value: "shock-wriggle-bold",
    label: "ゲジゲジ太",
    groupLabel: "心の声",
    imageUrl: shockWriggleBoldUrl,
    svgMarkup: shockWriggleBoldRaw,
    sourceUrl: "https://fukidesign.com/e1050/",
  },
  {
    value: "line-direct",
    label: "直下線 1",
    groupLabel: "下線",
    imageUrl: lineDirectUrl,
    svgMarkup: lineDirectRaw,
    sourceUrl: "https://fukidesign.com/e1118/",
  },
  {
    value: "line-direct-soft",
    label: "直下線 3",
    groupLabel: "下線",
    imageUrl: lineDirectSoftUrl,
    svgMarkup: lineDirectSoftRaw,
    sourceUrl: "https://fukidesign.com/e1120/",
  },
];

export const IMAGE_TEXT_BACKGROUND_MAP = Object.fromEntries(
  IMAGE_TEXT_BACKGROUND_OPTIONS.map((option) => [option.value, option])
) as Record<ImageTextBackgroundStyle, ImageTextBackgroundOption>;

type TextBackgroundOption = {
  value: TextBackgroundStyle;
  label: string;
};

const BASE_TEXT_BACKGROUND_OPTIONS: TextBackgroundOption[] = [
  { value: "none", label: "なし" },
  { value: "box", label: "背景ボックス" },
  { value: "bubble-up", label: "吹き出し上" },
  { value: "bubble-right", label: "吹き出し右" },
  { value: "bubble-down", label: "吹き出し下" },
  { value: "bubble-left", label: "吹き出し左" },
];

export const TEXT_BACKGROUND_OPTIONS: TextBackgroundOption[] = [
  ...BASE_TEXT_BACKGROUND_OPTIONS,
  ...IMAGE_TEXT_BACKGROUND_OPTIONS.map((option) => ({ value: option.value, label: option.label })),
];

export const TEXT_BACKGROUND_OPTION_GROUPS: Array<{ label: string; options: TextBackgroundOption[] }> = [
  {
    label: "基本",
    options: BASE_TEXT_BACKGROUND_OPTIONS,
  },
  ...["丸・楕円", "四角", "モコモコ", "多角形", "爆発", "思考", "ギザギザ", "心の声", "下線"].map((groupLabel) => ({
    label: groupLabel,
    options: IMAGE_TEXT_BACKGROUND_OPTIONS.filter((option) => option.groupLabel === groupLabel).map((option) => ({
      value: option.value,
      label: option.label,
    })),
  })),
];

const NON_COLORABLE_TEXT_BACKGROUNDS = new Set<TextBackgroundStyle>(["none", "line-direct", "line-direct-soft"]);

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
  return !NON_COLORABLE_TEXT_BACKGROUNDS.has(style);
}
