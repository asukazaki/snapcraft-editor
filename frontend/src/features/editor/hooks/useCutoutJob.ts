import { useCallback, useRef } from "react";
import { createCutoutJob, fetchCutoutJob } from "../../../api/cutoutApi";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useEditorStore } from "../../../app/store/editorStore";
import { useUiStore } from "../../../app/store/uiStore";
import { extractBase64Content } from "../../../shared/utils/file";
import { pushHistorySnapshot } from "../services/historyService";

function sleep(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function nowIso() {
  return new Date().toISOString();
}

export function useCutoutJob() {
  const session = useSessionStore((state) => state.session);
  const setCutoutState = useEditorStore((state) => state.setCutoutState);
  const pollingRef = useRef(false);
  const setToast = useUiStore((state) => state.setToast);

  const pollJob = useCallback(async (jobId: string) => {
    while (pollingRef.current) {
      const response = await fetchCutoutJob(jobId);
      if (response.jobStatus === "QUEUED" || response.jobStatus === "RUNNING") {
        setCutoutState({
          status: response.jobStatus,
          lastPolledAt: nowIso(),
        });
        await sleep(1000);
        continue;
      }

      if (response.jobStatus === "FAILED") {
        setCutoutState({
          status: "FAILED",
          errorMessage: response.errorMessage ?? "切り抜きに失敗しました。",
          lastPolledAt: nowIso(),
        });
        setToast({ type: "error", message: "切り抜きに失敗しました。" });
        return;
      }

      if (response.jobStatus === "SUCCEEDED" && response.resultImageRef) {
        setCutoutState({
          status: "SUCCEEDED",
          resultImageUrl: response.resultImageRef.downloadUrl,
          errorMessage: undefined,
          lastPolledAt: nowIso(),
          resultReceivedAt: nowIso(),
          imageAppliedAt: undefined,
        });
        pushHistorySnapshot();
        setToast({ type: "info", message: "切り抜きを反映しました。" });
        return;
      }
    }
  }, [setCutoutState, setToast]);

  const startCutout = useCallback(async () => {
    if (!session) {
      return;
    }
    pollingRef.current = true;
    setCutoutState({
      jobId: undefined,
      status: "QUEUED",
      errorMessage: undefined,
      resultImageUrl: undefined,
      requestStartedAt: nowIso(),
      lastPolledAt: undefined,
      resultReceivedAt: undefined,
      imageAppliedAt: undefined,
    });

    try {
      const response = await createCutoutJob({
        sessionId: session.sessionId,
        sourceImageName: session.sourceImage.fileName,
        sourceImageMimeType: session.sourceImage.mimeType,
        sourceImageBase64: extractBase64Content(session.sourceImage.dataUrl),
        processingMode: "AUTO_SUBJECT",
      });
      setCutoutState({
        jobId: response.cutoutJobId,
        status: response.jobStatus,
        lastPolledAt: nowIso(),
      });
      await pollJob(response.cutoutJobId);
    } catch (error) {
      setCutoutState({
        status: "FAILED",
        errorMessage: error instanceof Error ? error.message : "切り抜きに失敗しました。",
        lastPolledAt: nowIso(),
      });
      setToast({ type: "error", message: "切り抜きの開始に失敗しました。" });
    }
  }, [pollJob, session, setCutoutState, setToast]);

  const cancelPolling = useCallback(() => {
    pollingRef.current = false;
  }, []);

  const markCutoutImageApplied = useCallback((imageUrl: string) => {
    const state = useEditorStore.getState().cutout;
    if (state.resultImageUrl !== imageUrl || state.imageAppliedAt) {
      return;
    }
    setCutoutState({ imageAppliedAt: nowIso() });
  }, [setCutoutState]);

  return { startCutout, cancelPolling, markCutoutImageApplied };
}
