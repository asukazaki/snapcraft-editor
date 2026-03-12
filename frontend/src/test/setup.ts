import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { useAppStore } from "../app/store/appStore";
import { useEditorStore } from "../app/store/editorStore";
import { useHistoryStore } from "../app/store/historyStore";
import { useSessionStore } from "../app/store/sessionStore";
import { useUiStore } from "../app/store/uiStore";

if (!File.prototype.arrayBuffer) {
  File.prototype.arrayBuffer = function arrayBuffer() {
    return new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as ArrayBuffer);
      reader.onerror = () => reject(reader.error ?? new Error("ファイルの読み込みに失敗しました。"));
      reader.readAsArrayBuffer(this);
    });
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();

  useAppStore.setState({
    appConfig: null,
    presets: [],
    stamps: [],
    isBootstrapping: true,
    bootstrapError: null,
  });
  useSessionStore.setState({
    session: null,
  });
  useEditorStore.setState({
    crop: null,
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
  useHistoryStore.setState({
    past: [],
    future: [],
  });
  useUiStore.setState({
    selectedTool: "select",
    cropInteractionMode: "frame",
    selectedElementId: null,
    saveDialogOpen: false,
    toast: null,
    previewMode: false,
  });
});
