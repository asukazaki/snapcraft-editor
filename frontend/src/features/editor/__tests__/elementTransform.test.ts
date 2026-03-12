import { describe, expect, it } from "vitest";
import {
  MIN_EFFECT_HEIGHT_PX,
  MIN_EFFECT_WIDTH_PX,
  MIN_STAMP_DISPLAY_HEIGHT_PX,
  MIN_STAMP_DISPLAY_WIDTH_PX,
  MIN_TEXT_BOX_HEIGHT_PX,
  MIN_TEXT_BOX_WIDTH_PX,
  normalizeResizedEffectFrame,
  normalizeResizedStampFrame,
  normalizeResizedTextFrame,
} from "../utils/elementTransform";

describe("elementTransform", () => {
  it("集中線リサイズ後の中心座標から top-left とサイズを計算する", () => {
    expect(
      normalizeResizedEffectFrame({
        centerX: 260,
        centerY: 190,
        widthPx: 320,
        heightPx: 240,
        scaleX: 1.25,
        scaleY: 0.5,
      })
    ).toEqual({
      x: 60,
      y: 130,
      widthPx: 400,
      heightPx: 120,
    });
  });

  it("集中線は最小サイズ未満に縮めない", () => {
    expect(
      normalizeResizedEffectFrame({
        centerX: 120,
        centerY: 100,
        widthPx: 200,
        heightPx: 160,
        scaleX: 0.1,
        scaleY: 0.05,
      })
    ).toEqual({
      x: 120 - MIN_EFFECT_WIDTH_PX / 2,
      y: 100 - MIN_EFFECT_HEIGHT_PX / 2,
      widthPx: MIN_EFFECT_WIDTH_PX,
      heightPx: MIN_EFFECT_HEIGHT_PX,
    });
  });

  it("テキストリサイズ後の位置とサイズを丸めて補正する", () => {
    expect(
      normalizeResizedTextFrame({
        x: 48.4,
        y: 72.6,
        boxWidthPx: 220,
        boxHeightPx: 140,
        scaleX: 1.2,
        scaleY: 1.5,
      })
    ).toEqual({
      x: 48,
      y: 73,
      boxWidthPx: 264,
      boxHeightPx: 210,
    });
  });

  it("テキストは最小サイズ未満に縮めない", () => {
    expect(
      normalizeResizedTextFrame({
        x: 10,
        y: 20,
        boxWidthPx: 180,
        boxHeightPx: 100,
        scaleX: 0.05,
        scaleY: 0.2,
      })
    ).toEqual({
      x: 10,
      y: 20,
      boxWidthPx: MIN_TEXT_BOX_WIDTH_PX,
      boxHeightPx: MIN_TEXT_BOX_HEIGHT_PX,
    });
  });

  it("スタンプリサイズ後の表示サイズを基準サイズへ戻して補正する", () => {
    expect(
      normalizeResizedStampFrame({
        x: 81.2,
        y: 41.4,
        widthPx: 120,
        heightPx: 80,
        scaleRatio: 1.5,
        scaleX: 1.2,
        scaleY: 0.75,
      })
    ).toEqual({
      x: 81,
      y: 41,
      widthPx: 144,
      heightPx: 60,
    });
  });

  it("スタンプは表示最小サイズ未満に縮めない", () => {
    expect(
      normalizeResizedStampFrame({
        x: 12,
        y: 18,
        widthPx: 90,
        heightPx: 60,
        scaleRatio: 0.5,
        scaleX: 0.1,
        scaleY: 0.1,
      })
    ).toEqual({
      x: 12,
      y: 18,
      widthPx: MIN_STAMP_DISPLAY_WIDTH_PX / 0.5,
      heightPx: MIN_STAMP_DISPLAY_HEIGHT_PX / 0.5,
    });
  });
});
