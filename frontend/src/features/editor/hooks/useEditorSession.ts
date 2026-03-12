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
  const crop = useEditorStore((state) => state.crop);
  const imageTransform = useEditorStore((state) => state.imageTransform);
  const cutout = useEditorStore((state) => state.cutout);
  const canvasBackgroundColor = useEditorStore((state) => state.canvasBackgroundColor);
  const blurStrength = useEditorStore((state) => state.blurStrength);
  const penColor = useEditorStore((state) => state.penColor);
  const penThickness = useEditorStore((state) => state.penThickness);
  const texts = useEditorStore((state) => state.texts);
  const stamps = useEditorStore((state) => state.stamps);
  const effects = useEditorStore((state) => state.effects);
  const strokes = useEditorStore((state) => state.strokes);
  const selectedTool = useUiStore((state) => state.selectedTool);
  const cropInteractionMode = useUiStore((state) => state.cropInteractionMode);
  const setSelectedTool = useUiStore((state) => state.setSelectedTool);
  const setCropInteractionMode = useUiStore((state) => state.setCropInteractionMode);
  const saveDialogOpen = useUiStore((state) => state.saveDialogOpen);
  const setSaveDialogOpen = useUiStore((state) => state.setSaveDialogOpen);
  const previewMode = useUiStore((state) => state.previewMode);
  const setPreviewMode = useUiStore((state) => state.setPreviewMode);

  const editorState = {
    crop,
    imageTransform,
    cutout,
    canvasBackgroundColor,
    blurStrength,
    penColor,
    penThickness,
    texts,
    stamps,
    effects,
    strokes,
  };

  const activePreset = useMemo(() => presets.find((preset) => preset.presetId === session?.activePresetId) ?? null, [presets, session?.activePresetId]);

  return {
    appConfig,
    presets,
    activePreset,
    session,
    editorState,
    selectedTool,
    cropInteractionMode,
    saveDialogOpen,
    previewMode,
    setSelectedTool,
    setCropInteractionMode,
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
