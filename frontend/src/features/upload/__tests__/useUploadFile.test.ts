import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useAppStore } from "../../../app/store/appStore";
import { useUploadFile } from "../hooks/useUploadFile";
import { readFileAsDataUrl } from "../../../shared/utils/file";
import { fitCanvasSize, loadImageMeta } from "../../../shared/utils/image";
import { parseSnapshotArchive } from "../../editor/services/snapshotService";

vi.mock("../../../shared/utils/file", () => ({
  readFileAsDataUrl: vi.fn(),
}));

vi.mock("../../../shared/utils/image", () => ({
  fitCanvasSize: vi.fn(),
  loadImageMeta: vi.fn(),
}));

vi.mock("../../editor/services/snapshotService", () => ({
  parseSnapshotArchive: vi.fn(),
}));

const mockedReadFileAsDataUrl = vi.mocked(readFileAsDataUrl);
const mockedLoadImageMeta = vi.mocked(loadImageMeta);
const mockedFitCanvasSize = vi.mocked(fitCanvasSize);
const mockedParseSnapshotArchive = vi.mocked(parseSnapshotArchive);

describe("useUploadFile", () => {
  beforeEach(() => {
    useAppStore.setState({
      appConfig: {
        supportedMimeTypes: ["image/png", "image/jpeg"],
        maxUploadSizeBytes: 10 * 1024 * 1024,
        supportedBrowsers: [],
        features: {
          temporarySave: false,
          serverCutout: true,
          formatPresetSave: true,
        },
      },
      isBootstrapping: false,
      bootstrapError: null,
    });

    vi.spyOn(globalThis.crypto, "randomUUID").mockReturnValue("123e4567-e89b-12d3-a456-426614174000");
    mockedReadFileAsDataUrl.mockResolvedValue("data:image/png;base64,encoded");
    mockedLoadImageMeta.mockResolvedValue({ widthPx: 1200, heightPx: 800 });
    mockedFitCanvasSize.mockReturnValue({ widthPx: 960, heightPx: 640 });
  });

  it("PNG/JPEG 以外は拒否する", async () => {
    const { result } = renderHook(() => useUploadFile());
    const file = new File(["text"], "note.txt", { type: "text/plain" });

    await expect(result.current.loadImageFile(file)).rejects.toThrow("PNG/JPEG を選択してください。");
  });

  it("最大サイズを超える画像は拒否する", async () => {
    useAppStore.setState({
      appConfig: {
        supportedMimeTypes: ["image/png", "image/jpeg"],
        maxUploadSizeBytes: 3,
        supportedBrowsers: [],
        features: {
          temporarySave: false,
          serverCutout: true,
          formatPresetSave: true,
        },
      },
    });
    const { result } = renderHook(() => useUploadFile());
    const file = new File(["1234"], "large.png", { type: "image/png" });

    await expect(result.current.loadImageFile(file)).rejects.toThrow("10MB 以下の画像を選択してください。");
  });

  it("画像読込時に編集セッションと初期 editorState を生成する", async () => {
    const { result } = renderHook(() => useUploadFile());
    const file = new File(["image"], "sample.png", { type: "image/png" });

    const loaded = await result.current.loadImageFile(file);

    expect(mockedReadFileAsDataUrl).toHaveBeenCalledWith(file);
    expect(mockedLoadImageMeta).toHaveBeenCalledWith("data:image/png;base64,encoded");
    expect(mockedFitCanvasSize).toHaveBeenCalledWith(1200, 800);
    expect(loaded.session).toMatchObject({
      sessionId: "sess_123e4567-e89b-12d3-a456-426614174000",
      status: "EDITING",
      sourceImage: {
        fileName: "sample.png",
        mimeType: "image/png",
        widthPx: 1200,
        heightPx: 800,
        dataUrl: "data:image/png;base64,encoded",
      },
      canvas: {
        widthPx: 960,
        heightPx: 640,
        zoomRatio: 1,
      },
    });
    expect(loaded.crop).toEqual({ x: 0, y: 0, width: 960, height: 640 });
    expect(loaded.editorState).toMatchObject({
      crop: { x: 0, y: 0, width: 960, height: 640 },
      cutout: { status: "IDLE" },
      canvasBackgroundColor: "#ffffff",
      blurStrength: 0,
      penColor: "#d62828",
      penThickness: 6,
      strokes: [],
      texts: [],
      stamps: [],
      effects: [],
    });
  });

  it("スナップショット読込時は parseSnapshotArchive の結果を返す", async () => {
    const snapshot = {
      schemaVersion: "1.6.0" as const,
      session: {
        sessionId: "sess_snapshot",
        status: "EDITING" as const,
        sourceImage: {
          fileName: "saved.png",
          mimeType: "image/png" as const,
          widthPx: 400,
          heightPx: 300,
          dataUrl: "data:image/png;base64,saved",
        },
        canvas: {
          widthPx: 400,
          heightPx: 300,
          zoomRatio: 1,
        },
      },
      editorState: {
        crop: null,
        imageTransform: { scale: 1, offsetX: 0, offsetY: 0 },
        cutout: { status: "IDLE" as const },
        canvasBackgroundColor: "#ffffff",
        blurStrength: 0,
        penColor: "#d62828",
        penThickness: 6,
        strokes: [],
        texts: [],
        stamps: [],
        effects: [],
      },
    };
    mockedParseSnapshotArchive.mockResolvedValue(snapshot);
    const { result } = renderHook(() => useUploadFile());
    const file = new File(["zip"], "saved.zip", { type: "application/zip" });

    await expect(result.current.loadSnapshotFile(file)).resolves.toEqual({
      session: snapshot.session,
      editorState: snapshot.editorState,
    });
    expect(mockedParseSnapshotArchive).toHaveBeenCalledWith(file);
  });
});
