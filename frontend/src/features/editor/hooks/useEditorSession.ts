import { useMemo } from "react";
import { useAppStore } from "../../../app/store/appStore";
import { getEditorSnapshot, useEditorStore } from "../../../app/store/editorStore";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useUiStore } from "../../../app/store/uiStore";
import { pushHistorySnapshot, redoHistory, undoHistory } from "../services/historyService";

export function useEditorSession() {
  const appConfig = useAppStore((state) => state.appConfig);
  const presets = useAppStore((state) => state.presets);
  const session = useSessionStore((state) => state.session);
  const setSessionStatus = useSessionStore((state) => state.setSessionStatus);
  const editorState = useEditorStore((state) => ({
    crop: state.crop,
    cutout: state.cutout,
    blurStrength: state.blurStrength,
    penColor: state.penColor,
    penThickness: state.penThickness,
    texts: state.texts,
    stamps: state.stamps,
    strokes: state.strokes,
  }));
  const selectedTool = useUiStore((state) => state.selectedTool);
  const setSelectedTool = useUiStore((state) => state.setSelectedTool);
  const saveDialogOpen = useUiStore((state) => state.saveDialogOpen);
  const setSaveDialogOpen = useUiStore((state) => state.setSaveDialogOpen);
  const previewMode = useUiStore((state) => state.previewMode);
  const setPreviewMode = useUiStore((state) => state.setPreviewMode);

  const activePreset = useMemo(() => presets.find((preset) => preset.presetId === session?.activePresetId) ?? null, [presets, session?.activePresetId]);

  return {
    appConfig,
    presets,
    activePreset,
    session,
    editorState,
    selectedTool,
    saveDialogOpen,
    previewMode,
    setSelectedTool,
    setPreviewMode,
    openSaveDialog: () => {
      setSessionStatus("SAVE_CONFIRMING");
      setSaveDialogOpen(true);
    },
    closeSaveDialog: () => setSaveDialogOpen(false),
    pushHistorySnapshot,
    undoHistory,
    redoHistory,
    snapshot: getEditorSnapshot,
  };
}
