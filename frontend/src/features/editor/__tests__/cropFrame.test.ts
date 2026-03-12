import { describe, expect, it } from "vitest";
import { buildCropRectForPreset, clampCropRect, resizeCropRect } from "../utils/cropFrame";

describe("cropFrame", () => {
  it("プリセット比率でキャンバス内に収まるクロップ枠を作る", () => {
    const crop = buildCropRectForPreset({
      canvasWidth: 960,
      canvasHeight: 640,
      presetWidth: 240,
      presetHeight: 240,
    });

    expect(crop.width).toBe(crop.height);
    expect(crop.x).toBeGreaterThanOrEqual(0);
    expect(crop.y).toBeGreaterThanOrEqual(0);
  });

  it("クロップ枠をキャンバス内に補正する", () => {
    expect(
      clampCropRect(
        {
          x: -40,
          y: 620,
          width: 500,
          height: 80,
        },
        960,
        640
      )
    ).toEqual({
      x: 0,
      y: 560,
      width: 500,
      height: 80,
    });
  });

  it("自由トリミングの右下ハンドルで枠サイズを変更できる", () => {
    expect(
      resizeCropRect({
        crop: { x: 100, y: 120, width: 200, height: 160 },
        direction: "se",
        pointerX: 380,
        pointerY: 360,
        canvasWidth: 960,
        canvasHeight: 640,
      })
    ).toEqual({
      x: 100,
      y: 120,
      width: 280,
      height: 240,
    });
  });
});
