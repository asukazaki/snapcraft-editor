import { create } from "zustand";

export type ToolMode = "select" | "crop" | "pen" | "text" | "stamp" | "effect" | "blur";

type Toast = {
  type: "info" | "error";
  message: string;
} | null;

export type CropInteractionMode = "frame" | "image";

type UiStore = {
  selectedTool: ToolMode;
  cropInteractionMode: CropInteractionMode;
  selectedElementId: string | null;
  saveDialogOpen: boolean;
  toast: Toast;
  previewMode: boolean;
  setSelectedTool: (tool: ToolMode) => void;
  setCropInteractionMode: (mode: CropInteractionMode) => void;
  setSelectedElementId: (id: string | null) => void;
  setSaveDialogOpen: (open: boolean) => void;
  setToast: (toast: Toast) => void;
  setPreviewMode: (value: boolean) => void;
};

export const useUiStore = create<UiStore>((set) => ({
  selectedTool: "select",
  cropInteractionMode: "frame",
  selectedElementId: null,
  saveDialogOpen: false,
  toast: null,
  previewMode: false,
  setSelectedTool: (selectedTool) => set({ selectedTool }),
  setCropInteractionMode: (cropInteractionMode) => set({ cropInteractionMode }),
  setSelectedElementId: (selectedElementId) => set({ selectedElementId }),
  setSaveDialogOpen: (saveDialogOpen) => set({ saveDialogOpen }),
  setToast: (toast) => set({ toast }),
  setPreviewMode: (previewMode) => set({ previewMode }),
}));
