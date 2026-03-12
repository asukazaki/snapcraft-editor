import { describe, expect, it } from "vitest";
import { dedupePresetsByDisplay, getPresetDisplayLabel } from "../utils/presetLabel";

describe("presetLabel", () => {
  it("個数表記を除いた種類とサイズを表示する", () => {
    expect(
      getPresetDisplayLabel({
        presetId: "line_stamp_pack_8",
        presetName: "LINE スタンプ画像 8個",
        category: "LINE_STAMP",
        widthPx: 370,
        heightPx: 320,
        fileFormat: "PNG",
      })
    ).toBe("LINE スタンプ画像 / 370 x 320");
  });

  it("種類とサイズが同じプリセットは一覧で重複表示しない", () => {
    expect(
      dedupePresetsByDisplay([
        {
          presetId: "line_stamp_pack_8",
          presetName: "LINE スタンプ画像 8個",
          category: "LINE_STAMP",
          widthPx: 370,
          heightPx: 320,
          fileFormat: "PNG",
        },
        {
          presetId: "line_stamp_pack_16",
          presetName: "LINE スタンプ画像 16個",
          category: "LINE_STAMP",
          widthPx: 370,
          heightPx: 320,
          fileFormat: "PNG",
        },
      ])
    ).toHaveLength(1);
  });
});
