import { describe, expect, it } from "vitest";
import { validateExportCondition } from "../utils/exportValidation";

describe("validateExportCondition", () => {
  it("透過必須プリセットで JPEG を拒否する", () => {
    const issues = validateExportCondition(
      {
        crop: { x: 0, y: 0, width: 100, height: 100 },
        imageTransform: { scale: 1, offsetX: 0, offsetY: 0 },
        cutout: { status: "IDLE" },
        canvasBackgroundColor: "#ffffff",
        blurStrength: 0,
        penColor: "#000",
        penThickness: 4,
        strokes: [],
        texts: [],
        stamps: [],
        effects: [],
      },
      {
        presetId: "line",
        presetName: "LINE",
        category: "LINE_STAMP",
        widthPx: 240,
        heightPx: 240,
        fileFormat: "PNG",
        transparentRequired: true,
        evenSizeRequired: true,
      },
      { format: "JPEG" }
    );

    expect(issues).toHaveLength(1);
    expect(issues[0]?.field).toBe("format");
  });
});
