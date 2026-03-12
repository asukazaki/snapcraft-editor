import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { createSnapshotArchive, parseSnapshotArchive } from "../services/snapshotService";
import { DEFAULT_TEXT_BOX_HEIGHT_PX, DEFAULT_TEXT_BOX_WIDTH_PX, DEFAULT_TEXT_FONT_FAMILY } from "../../../shared/constants/textStyles";

describe("snapshotService", () => {
  it("1.6.0 スナップショットでテキスト装飾と集中線を保存・復元する", async () => {
    const session = {
      sessionId: "sess_1",
      status: "EDITING" as const,
      sourceImage: {
        fileName: "sample.png",
        mimeType: "image/png" as const,
        widthPx: 400,
        heightPx: 300,
        dataUrl: "data:image/png;base64,abc",
      },
      canvas: {
        widthPx: 400,
        heightPx: 300,
        zoomRatio: 1,
      },
      activePresetId: "preset_1",
    };
    const editorState = {
      crop: { x: 0, y: 0, width: 300, height: 200 },
      imageTransform: { scale: 1.6, offsetX: -40, offsetY: -20 },
      cutout: { status: "IDLE" as const },
      canvasBackgroundColor: "#dbeafe",
      blurStrength: 0,
      penColor: "#000000",
      penThickness: 4,
      strokes: [],
      texts: [
        {
          id: "text_1",
          content: "吹き出し",
          fontSize: 24,
          fontFamily: DEFAULT_TEXT_FONT_FAMILY,
          fontColor: "#111827",
          backgroundStyle: "thought-classic" as const,
          backgroundColor: null,
          writingMode: "vertical" as const,
          boxWidthPx: 240,
          boxHeightPx: 260,
          x: 80,
          y: 90,
          rotation: 0,
          zOrder: 0,
        },
      ],
      stamps: [],
      effects: [
        {
          id: "effect_1",
          kind: "concentration" as const,
          x: 24,
          y: 12,
          widthPx: 320,
          heightPx: 240,
          rotation: 12,
          opacity: 0.72,
          zOrder: 0,
          placement: "under-stamp" as const,
          color: "#111111",
          lineCount: 48,
          innerRadiusRatio: 0.22,
          strokeWidthPx: 3,
        },
        {
          id: "effect_2",
          kind: "concentration-image" as const,
          effectAssetId: "mangasozai_947",
          imageUrl: "/effects/mangasozai/concentration-947.svg",
          x: 40,
          y: 24,
          widthPx: 320,
          heightPx: 180,
          rotation: 0,
          opacity: 0.68,
          zOrder: 1,
          placement: "over-image" as const,
        },
      ],
    };

    const archive = await createSnapshotArchive(session, editorState);
    const parsed = await parseSnapshotArchive(new File([archive], "snapshot.zip", { type: "application/zip" }));

    expect(parsed.schemaVersion).toBe("1.6.0");
    expect(parsed.editorState.canvasBackgroundColor).toBe("#dbeafe");
    expect(parsed.editorState.imageTransform).toEqual({ scale: 1.6, offsetX: -40, offsetY: -20 });
    expect(parsed.editorState.texts[0]).toMatchObject({
      fontFamily: DEFAULT_TEXT_FONT_FAMILY,
      backgroundStyle: "thought-classic",
      backgroundColor: null,
      writingMode: "vertical",
      boxWidthPx: 240,
      boxHeightPx: 260,
    });
    expect(parsed.editorState.effects[0]).toMatchObject({
      kind: "concentration",
      placement: "under-stamp",
      lineCount: 48,
    });
    expect(parsed.editorState.effects[1]).toMatchObject({
      kind: "concentration-image",
      effectAssetId: "mangasozai_947",
      imageUrl: "/effects/mangasozai/concentration-947.svg",
    });
  });

  it("1.2.0 スナップショット読み込み時に背景色を補完する", async () => {
    const zip = new JSZip();
    zip.file(
      "snapshot.json",
      JSON.stringify({
        schemaVersion: "1.2.0",
        session: {
          sessionId: "sess_legacy_v120",
          status: "EDITING",
          sourceImage: {
            fileName: "legacy-v120.png",
            mimeType: "image/png",
            widthPx: 320,
            heightPx: 240,
            dataUrl: "data:image/png;base64,legacy",
          },
          canvas: {
            widthPx: 320,
            heightPx: 240,
            zoomRatio: 1,
          },
        },
        editorState: {
          crop: null,
          cutout: { status: "IDLE" },
          blurStrength: 0,
          penColor: "#d62828",
          penThickness: 6,
          strokes: [],
          texts: [
            {
              id: "text_legacy_v120",
              content: "旧1.2",
              fontSize: 20,
              fontFamily: DEFAULT_TEXT_FONT_FAMILY,
              fontColor: "#222222",
              backgroundStyle: "thought-wave",
              backgroundColor: "#fff4cc",
              writingMode: "horizontal",
              boxWidthPx: 220,
              boxHeightPx: 140,
              x: 40,
              y: 50,
              rotation: 0,
              zOrder: 0,
            },
          ],
          stamps: [],
        },
      })
    );

    const archive = await zip.generateAsync({ type: "blob" });
    const parsed = await parseSnapshotArchive(new File([archive], "legacy-v120.zip", { type: "application/zip" }));

    expect(parsed.schemaVersion).toBe("1.6.0");
    expect(parsed.editorState.canvasBackgroundColor).toBe("#ffffff");
    expect(parsed.editorState.imageTransform).toEqual({ scale: 1, offsetX: 0, offsetY: 0 });
    expect(parsed.editorState.effects).toEqual([]);
    expect(parsed.editorState.texts[0]).toMatchObject({
      backgroundStyle: "thought-wave",
      backgroundColor: "#fff4cc",
      writingMode: "horizontal",
    });
  });

  it("1.1.0 スナップショット読み込み時にサイズと書字方向を補完する", async () => {
    const zip = new JSZip();
    zip.file(
      "snapshot.json",
      JSON.stringify({
        schemaVersion: "1.1.0",
        session: {
          sessionId: "sess_legacy_v110",
          status: "EDITING",
          sourceImage: {
            fileName: "legacy-v110.png",
            mimeType: "image/png",
            widthPx: 320,
            heightPx: 240,
            dataUrl: "data:image/png;base64,legacy",
          },
          canvas: {
            widthPx: 320,
            heightPx: 240,
            zoomRatio: 1,
          },
        },
        editorState: {
          crop: null,
          cutout: { status: "IDLE" },
          blurStrength: 0,
          penColor: "#d62828",
          penThickness: 6,
          strokes: [],
          texts: [
            {
              id: "text_legacy_v110",
              content: "旧1.1",
              fontSize: 20,
              fontFamily: DEFAULT_TEXT_FONT_FAMILY,
              fontColor: "#222222",
              backgroundStyle: "bubble-right",
              backgroundColor: "#ffffff",
              x: 40,
              y: 50,
              rotation: 0,
              zOrder: 0,
            },
          ],
          stamps: [],
        },
      })
    );

    const archive = await zip.generateAsync({ type: "blob" });
    const parsed = await parseSnapshotArchive(new File([archive], "legacy-v110.zip", { type: "application/zip" }));

    expect(parsed.schemaVersion).toBe("1.6.0");
    expect(parsed.editorState.canvasBackgroundColor).toBe("#ffffff");
    expect(parsed.editorState.imageTransform).toEqual({ scale: 1, offsetX: 0, offsetY: 0 });
    expect(parsed.editorState.effects).toEqual([]);
    expect(parsed.editorState.texts[0]).toMatchObject({
      fontFamily: DEFAULT_TEXT_FONT_FAMILY,
      backgroundStyle: "bubble-right",
      backgroundColor: "#ffffff",
      writingMode: "horizontal",
      boxWidthPx: DEFAULT_TEXT_BOX_WIDTH_PX,
      boxHeightPx: DEFAULT_TEXT_BOX_HEIGHT_PX,
    });
  });

  it("1.0.0 スナップショット読み込み時に新属性を補完する", async () => {
    const zip = new JSZip();
    zip.file(
      "snapshot.json",
      JSON.stringify({
        schemaVersion: "1.0.0",
        session: {
          sessionId: "sess_legacy",
          status: "EDITING",
          sourceImage: {
            fileName: "legacy.png",
            mimeType: "image/png",
            widthPx: 320,
            heightPx: 240,
            dataUrl: "data:image/png;base64,legacy",
          },
          canvas: {
            widthPx: 320,
            heightPx: 240,
            zoomRatio: 1,
          },
        },
        editorState: {
          crop: null,
          cutout: { status: "IDLE" },
          blurStrength: 0,
          penColor: "#d62828",
          penThickness: 6,
          strokes: [],
          texts: [
            {
              id: "text_legacy",
              content: "旧データ",
              fontSize: 20,
              fontColor: "#222222",
              x: 40,
              y: 50,
              rotation: 0,
              zOrder: 0,
            },
          ],
          stamps: [],
        },
      })
    );

    const archive = await zip.generateAsync({ type: "blob" });
    const parsed = await parseSnapshotArchive(new File([archive], "legacy.zip", { type: "application/zip" }));

    expect(parsed.schemaVersion).toBe("1.6.0");
    expect(parsed.editorState.canvasBackgroundColor).toBe("#ffffff");
    expect(parsed.editorState.imageTransform).toEqual({ scale: 1, offsetX: 0, offsetY: 0 });
    expect(parsed.editorState.effects).toEqual([]);
    expect(parsed.editorState.texts[0]).toMatchObject({
      fontFamily: DEFAULT_TEXT_FONT_FAMILY,
      backgroundStyle: "none",
      backgroundColor: null,
      writingMode: "horizontal",
      boxWidthPx: DEFAULT_TEXT_BOX_WIDTH_PX,
      boxHeightPx: DEFAULT_TEXT_BOX_HEIGHT_PX,
    });
  });
});
