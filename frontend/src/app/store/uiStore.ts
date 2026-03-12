import { create } from "zustand";

export type ToolMode = "select" | "crop" | "pen" | "text" | "stamp" | "blur";

type Toast = {
  type: "info" | "error";
  message: string;
} | null;

type UiStore = {
  selectedTool: ToolMode;
  selectedElementId: string | null;
  saveDialogOpen: boolean;
  toast: Toast;
  previewMode: boolean;
  setSelectedTool: (tool: ToolMode) => void;
  setSelectedElementId: (id: string | null) => void;
  setSaveDialogOpen: (open: boolean) => void;
  setToast: (toast: Toast) => void;
  setPreviewMode: (value: boolean) => void;
};

export const useUiStore = create<UiStore>((set) => ({
  selectedTool: "select",
  selectedElementId: null,
  saveDialogOpen: false,
  toast: null,
  previewMode: false,
  setSelectedTool: (selectedTool) => set({ selectedTool }),
  setSelectedElementId: (selectedElementId) => set({ selectedElementId }),
  setSaveDialogOpen: (saveDialogOpen) => set({ saveDialogOpen }),
  setToast: (toast) => set({ toast }),
  setPreviewMode: (previewMode) => set({ previewMode }),
}));
