import { beforeEach, describe, expect, it } from "vitest";
import { useEditorStore } from "../../../app/store/editorStore";
import { useHistoryStore } from "../../../app/store/historyStore";
import { resetHistory, pushHistorySnapshot } from "../services/historyService";
import { DEFAULT_TEXT_BOX_HEIGHT_PX, DEFAULT_TEXT_BOX_WIDTH_PX, DEFAULT_TEXT_FONT_FAMILY } from "../../../shared/constants/textStyles";

describe("historyService", () => {
  beforeEach(() => {
    useHistoryStore.getState().clear();
    useEditorStore.setState({
      crop: null,
      imageTransform: { scale: 1, offsetX: 0, offsetY: 0 },
      cutout: { status: "IDLE" },
      canvasBackgroundColor: "#ffffff",
      blurStrength: 0,
      penColor: "#d62828",
      penThickness: 6,
      strokes: [],
      texts: [
        {
          id: "text_1",
          content: "履歴",
          fontSize: 32,
          fontFamily: DEFAULT_TEXT_FONT_FAMILY,
          fontColor: "#111827",
          backgroundStyle: "box",
          backgroundColor: "#ffffff",
          writingMode: "horizontal",
          boxWidthPx: DEFAULT_TEXT_BOX_WIDTH_PX,
          boxHeightPx: DEFAULT_TEXT_BOX_HEIGHT_PX,
          x: 60,
          y: 60,
          rotation: 0,
          zOrder: 0,
        },
      ],
      stamps: [],
      effects: [],
    });
  });

  it("背景スタイルと背景色を履歴スナップショットに保持する", () => {
    resetHistory();

    useEditorStore.getState().setCanvasBackgroundColor("#dbeafe");
    useEditorStore.getState().updateText("text_1", {
      backgroundStyle: "bubble-left",
      backgroundColor: "#ffeeaa",
      writingMode: "vertical",
      boxWidthPx: 260,
      boxHeightPx: 280,
    });
    useEditorStore.getState().addEffect({
      id: "effect_1",
      kind: "concentration",
      x: 20,
      y: 20,
      widthPx: 200,
      heightPx: 200,
      rotation: 10,
      opacity: 0.7,
      zOrder: 0,
      placement: "over-image",
      color: "#111111",
      lineCount: 40,
      innerRadiusRatio: 0.2,
      strokeWidthPx: 3,
    });
    pushHistorySnapshot();

    const latest = useHistoryStore.getState().past.at(-1);

    expect(latest?.canvasBackgroundColor).toBe("#dbeafe");
    expect(latest?.texts[0]).toMatchObject({
      backgroundStyle: "bubble-left",
      backgroundColor: "#ffeeaa",
      fontFamily: DEFAULT_TEXT_FONT_FAMILY,
      writingMode: "vertical",
      boxWidthPx: 260,
      boxHeightPx: 280,
    });
    expect(latest?.effects[0]).toMatchObject({
      kind: "concentration",
      placement: "over-image",
      lineCount: 40,
    });
  });
});
