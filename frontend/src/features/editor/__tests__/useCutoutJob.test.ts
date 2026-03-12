import { renderHook } from "@testing-library/react";
import { act } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createCutoutJob, fetchCutoutJob } from "../../../api/cutoutApi";
import { useEditorStore } from "../../../app/store/editorStore";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useUiStore } from "../../../app/store/uiStore";
import { extractBase64Content } from "../../../shared/utils/file";
import { pushHistorySnapshot } from "../services/historyService";
import { useCutoutJob } from "../hooks/useCutoutJob";

vi.mock("../../../api/cutoutApi", () => ({
  createCutoutJob: vi.fn(),
  fetchCutoutJob: vi.fn(),
}));

vi.mock("../../../shared/utils/file", async () => {
  const actual = await vi.importActual<typeof import("../../../shared/utils/file")>("../../../shared/utils/file");
  return {
    ...actual,
    extractBase64Content: vi.fn(),
  };
});

vi.mock("../services/historyService", () => ({
  pushHistorySnapshot: vi.fn(),
}));

const mockedCreateCutoutJob = vi.mocked(createCutoutJob);
const mockedFetchCutoutJob = vi.mocked(fetchCutoutJob);
const mockedExtractBase64Content = vi.mocked(extractBase64Content);
const mockedPushHistorySnapshot = vi.mocked(pushHistorySnapshot);

const session = {
  sessionId: "sess_1",
  status: "EDITING" as const,
  sourceImage: {
    fileName: "sample.png",
    mimeType: "image/png" as const,
    widthPx: 800,
    heightPx: 600,
    dataUrl: "data:image/png;base64,encoded-image",
  },
  canvas: {
    widthPx: 800,
    heightPx: 600,
    zoomRatio: 1,
  },
};

describe("useCutoutJob", () => {
  beforeEach(() => {
    useSessionStore.getState().createSession(session);
    useUiStore.setState({
      selectedTool: "select",
      cropInteractionMode: "frame",
      selectedElementId: null,
      saveDialogOpen: false,
      toast: null,
      previewMode: false,
    });
    mockedExtractBase64Content.mockReturnValue("encoded-image");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-12T00:00:00.000Z"));
  });

  it("セッション未設定時は API を呼ばずに終了する", async () => {
    useSessionStore.getState().clearSession();
    const { result } = renderHook(() => useCutoutJob());

    await act(async () => {
      await result.current.startCutout();
    });

    expect(mockedCreateCutoutJob).not.toHaveBeenCalled();
    expect(mockedFetchCutoutJob).not.toHaveBeenCalled();
    expect(useEditorStore.getState().cutout.status).toBe("IDLE");
  });

  it("RUNNING を経て SUCCEEDED になったとき結果画像と履歴を反映する", async () => {
    mockedCreateCutoutJob.mockResolvedValue({
      cutoutJobId: "job_1",
      jobStatus: "QUEUED",
    });
    mockedFetchCutoutJob
      .mockResolvedValueOnce({
        cutoutJobId: "job_1",
        jobStatus: "RUNNING",
      })
      .mockResolvedValueOnce({
        cutoutJobId: "job_1",
        jobStatus: "SUCCEEDED",
        resultImageRef: {
          mimeType: "image/png",
          downloadUrl: "https://example.com/result.png",
        },
      });

    const { result } = renderHook(() => useCutoutJob());
    const startPromise = result.current.startCutout();

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockedCreateCutoutJob).toHaveBeenCalledWith({
      sessionId: "sess_1",
      sourceImageName: "sample.png",
      sourceImageMimeType: "image/png",
      sourceImageBase64: "encoded-image",
      processingMode: "AUTO_SUBJECT",
    });
    expect(useEditorStore.getState().cutout).toMatchObject({
      jobId: "job_1",
      status: "RUNNING",
      lastPolledAt: "2026-03-12T00:00:00.000Z",
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    await act(async () => {
      await startPromise;
    });

    expect(useEditorStore.getState().cutout).toMatchObject({
      jobId: "job_1",
      status: "SUCCEEDED",
      resultImageUrl: "https://example.com/result.png",
      errorMessage: undefined,
      resultReceivedAt: "2026-03-12T00:00:01.000Z",
    });
    expect(mockedPushHistorySnapshot).toHaveBeenCalledTimes(1);
    expect(useUiStore.getState().toast).toBeNull();
  });

  it("FAILED 応答時は失敗状態とエラートーストを設定する", async () => {
    mockedCreateCutoutJob.mockResolvedValue({
      cutoutJobId: "job_2",
      jobStatus: "QUEUED",
    });
    mockedFetchCutoutJob.mockResolvedValue({
      cutoutJobId: "job_2",
      jobStatus: "FAILED",
      errorMessage: "切り抜き API エラー",
    });

    const { result } = renderHook(() => useCutoutJob());

    await act(async () => {
      await result.current.startCutout();
    });

    expect(useEditorStore.getState().cutout).toMatchObject({
      jobId: "job_2",
      status: "FAILED",
      errorMessage: "切り抜き API エラー",
    });
    expect(useUiStore.getState().toast).toEqual({
      type: "error",
      message: "切り抜きに失敗しました。",
    });
    expect(mockedPushHistorySnapshot).not.toHaveBeenCalled();
  });

  it("開始 API が失敗したときは FAILED と開始失敗トーストを設定する", async () => {
    mockedCreateCutoutJob.mockRejectedValue(new Error("開始できません"));
    const { result } = renderHook(() => useCutoutJob());

    await act(async () => {
      await result.current.startCutout();
    });

    expect(useEditorStore.getState().cutout).toMatchObject({
      status: "FAILED",
      errorMessage: "開始できません",
      resultImageUrl: undefined,
    });
    expect(useUiStore.getState().toast).toEqual({
      type: "error",
      message: "切り抜きの開始に失敗しました。",
    });
  });

  it("cancelPolling 後は追加ポーリングしない", async () => {
    mockedCreateCutoutJob.mockResolvedValue({
      cutoutJobId: "job_3",
      jobStatus: "QUEUED",
    });
    mockedFetchCutoutJob.mockResolvedValue({
      cutoutJobId: "job_3",
      jobStatus: "RUNNING",
    });

    const { result } = renderHook(() => useCutoutJob());
    const startPromise = result.current.startCutout();

    await act(async () => {
      await Promise.resolve();
    });
    expect(mockedFetchCutoutJob).toHaveBeenCalledTimes(1);

    act(() => {
      result.current.cancelPolling();
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    await act(async () => {
      await startPromise;
    });

    expect(mockedFetchCutoutJob).toHaveBeenCalledTimes(1);
    expect(useEditorStore.getState().cutout.status).toBe("RUNNING");
  });

  it("markCutoutImageApplied は一致 URL の初回だけ imageAppliedAt を設定する", () => {
    useEditorStore.setState({
      cutout: {
        jobId: "job_4",
        status: "SUCCEEDED",
        resultImageUrl: "https://example.com/result.png",
      },
    });
    const { result } = renderHook(() => useCutoutJob());

    act(() => {
      result.current.markCutoutImageApplied("https://example.com/result.png");
    });

    expect(useEditorStore.getState().cutout.imageAppliedAt).toBe("2026-03-12T00:00:00.000Z");

    act(() => {
      result.current.markCutoutImageApplied("https://example.com/result.png");
    });

    expect(useEditorStore.getState().cutout.imageAppliedAt).toBe("2026-03-12T00:00:00.000Z");
  });

  it("markCutoutImageApplied は URL 不一致なら無視する", () => {
    useEditorStore.setState({
      cutout: {
        jobId: "job_5",
        status: "SUCCEEDED",
        resultImageUrl: "https://example.com/result.png",
      },
    });
    const { result } = renderHook(() => useCutoutJob());

    act(() => {
      result.current.markCutoutImageApplied("https://example.com/other.png");
    });

    expect(useEditorStore.getState().cutout.imageAppliedAt).toBeUndefined();
  });
});
