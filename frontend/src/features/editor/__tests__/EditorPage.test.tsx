import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { EditorPage } from "../pages/EditorPage";
import { useAppStore } from "../../../app/store/appStore";
import { useEditorStore } from "../../../app/store/editorStore";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useUiStore } from "../../../app/store/uiStore";
import { renderExportBlob } from "../services/exportService";
import { useUploadFile } from "../../upload/hooks/useUploadFile";

vi.mock("../services/exportService", () => ({
  renderExportBlob: vi.fn(),
}));

vi.mock("../../upload/hooks/useUploadFile", () => ({
  useUploadFile: vi.fn(),
}));

vi.mock("../hooks/useCutoutJob", () => ({
  useCutoutJob: () => ({
    startCutout: vi.fn(),
    cancelPolling: vi.fn(),
    markCutoutImageApplied: vi.fn(),
  }),
}));

vi.mock("../components/CanvasStage", () => ({
  CanvasStage: (props: {
    stageRef: { current: unknown };
    previewMode: boolean;
    previewLoading?: boolean;
    previewError?: string | null;
    previewImageUrl?: string | null;
  }) => {
    useEffect(() => {
      props.stageRef.current = { id: "mock-stage" };
      return () => {
        props.stageRef.current = null;
      };
    }, [props.stageRef]);

    return (
      <div>
        <div data-testid="canvas-stage-mode">{props.previewMode ? "preview" : "edit"}</div>
        {props.previewLoading ? <div>preview-loading</div> : null}
        {props.previewError ? <div>{props.previewError}</div> : null}
        {props.previewImageUrl ? <img src={props.previewImageUrl} alt="save-preview-mock" /> : null}
      </div>
    );
  },
}));

vi.mock("../components/EditorSidebar", () => ({
  EditorSidebar: () => <div>sidebar</div>,
}));

vi.mock("../components/CutoutStatusBanner", () => ({
  CutoutStatusBanner: () => null,
}));

vi.mock("../components/SaveDialog", () => ({
  SaveDialog: () => null,
}));

const mockedRenderExportBlob = vi.mocked(renderExportBlob);
const mockedUseUploadFile = vi.mocked(useUploadFile);

describe("EditorPage", () => {
  beforeEach(() => {
    mockedRenderExportBlob.mockReset();
    mockedUseUploadFile.mockReset();
    useAppStore.setState({
      appConfig: null,
      presets: [],
      stamps: [],
      isBootstrapping: false,
      bootstrapError: null,
    });
    useSessionStore.setState({
      session: {
        sessionId: "sess_editor",
        status: "EDITING",
        sourceImage: {
          fileName: "source.png",
          mimeType: "image/png",
          widthPx: 1200,
          heightPx: 800,
          dataUrl: "data:image/png;base64,source",
        },
        canvas: {
          widthPx: 960,
          heightPx: 640,
          zoomRatio: 1,
        },
      },
    });
    useEditorStore.setState({
      crop: { x: 20, y: 30, width: 320, height: 240 },
      imageTransform: {
        scale: 1,
        offsetX: 0,
        offsetY: 0,
      },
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
    useUiStore.setState({
      selectedTool: "select",
      cropInteractionMode: "frame",
      selectedElementId: null,
      saveDialogOpen: false,
      toast: null,
      previewMode: false,
    });

    mockedRenderExportBlob.mockResolvedValue(new Blob(["preview"], { type: "image/png" }));
    mockedUseUploadFile.mockReturnValue({
      loadImageFile: vi.fn(),
      loadSnapshotFile: vi.fn(),
    });

    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    });
    Object.defineProperty(globalThis.URL, "createObjectURL", {
      configurable: true,
      writable: true,
      value: vi.fn(() => "blob:preview"),
    });
    Object.defineProperty(globalThis.URL, "revokeObjectURL", {
      configurable: true,
      writable: true,
      value: vi.fn(),
    });
  });

  it("プレビュー表示で保存結果ベースの画像を生成する", async () => {
    render(<EditorPage />);

    fireEvent.click(screen.getByRole("button", { name: "プレビュー表示" }));

    await waitFor(() => {
      expect(mockedRenderExportBlob).toHaveBeenCalledWith(
        expect.objectContaining({ id: "mock-stage" }),
        null,
        expect.objectContaining({
          format: "PNG",
          crop: { x: 20, y: 30, width: 320, height: 240 },
        })
      );
    });
    expect(await screen.findByAltText("save-preview-mock")).toBeInTheDocument();
  });

  it("画像を再選択すると編集セッションを差し替える", async () => {
    const loadImageFile = vi.fn().mockResolvedValue({
      session: {
        sessionId: "sess_reselected",
        status: "EDITING",
        sourceImage: {
          fileName: "reselected.png",
          mimeType: "image/png" as const,
          widthPx: 800,
          heightPx: 600,
          dataUrl: "data:image/png;base64,reselected",
        },
        canvas: {
          widthPx: 800,
          heightPx: 600,
          zoomRatio: 1,
        },
      },
      crop: { x: 0, y: 0, width: 800, height: 600 },
      editorState: {
        crop: { x: 0, y: 0, width: 800, height: 600 },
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
    });
    mockedUseUploadFile.mockReturnValue({
      loadImageFile,
      loadSnapshotFile: vi.fn(),
    });

    const { container } = render(<EditorPage />);
    const input = container.querySelector('input[type="file"][accept="image/png,image/jpeg"]');
    const file = new File(["image"], "reselected.png", { type: "image/png" });

    fireEvent.change(input as HTMLInputElement, { target: { files: [file] } });

    await waitFor(() => {
      expect(loadImageFile).toHaveBeenCalledWith(file);
    });
    expect(screen.getByText(/reselected\.png \/ 800 x 600/)).toBeInTheDocument();
    expect(screen.queryByText("画像を再読み込みしました。")).not.toBeInTheDocument();
  });
});
