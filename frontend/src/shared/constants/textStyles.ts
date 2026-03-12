export type TextBackgroundStyle = "none" | "box" | "bubble-up" | "bubble-right" | "bubble-down" | "bubble-left";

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

export const TEXT_BACKGROUND_OPTIONS: Array<{ value: TextBackgroundStyle; label: string }> = [
  { value: "none", label: "なし" },
  { value: "box", label: "背景ボックス" },
  { value: "bubble-up", label: "吹き出し上" },
  { value: "bubble-right", label: "吹き出し右" },
  { value: "bubble-down", label: "吹き出し下" },
  { value: "bubble-left", label: "吹き出し左" },
];

export function normalizeTextDecoration(input: {
  fontFamily?: string;
  backgroundStyle?: TextBackgroundStyle;
  backgroundColor?: string | null;
}) {
  return {
    fontFamily: input.fontFamily ?? DEFAULT_TEXT_FONT_FAMILY,
    backgroundStyle: input.backgroundStyle ?? "none",
    backgroundColor: input.backgroundColor ?? null,
  };
}
