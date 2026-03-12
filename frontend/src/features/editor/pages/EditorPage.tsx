import { useEffect, useMemo, useRef } from "react";
import Konva from "konva";
import { Navigate } from "react-router-dom";
import { useAppStore } from "../../../app/store/appStore";
import { useEditorStore } from "../../../app/store/editorStore";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useUiStore } from "../../../app/store/uiStore";
import { pushHistorySnapshot } from "../services/historyService";
import { useCutoutJob } from "../hooks/useCutoutJob";
import { useEditorSession } from "../hooks/useEditorSession";
import { EditorToolbar } from "../components/EditorToolbar";
import { CutoutStatusBanner } from "../components/CutoutStatusBanner";
import { CanvasStage } from "../components/CanvasStage";
import { EditorSidebar } from "../components/EditorSidebar";
import { SaveDialog } from "../components/SaveDialog";

export function EditorPage() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const { session, editorState, selectedTool, activePreset, previewMode, saveDialogOpen, setSelectedTool, setPreviewMode, openSaveDialog, closeSaveDialog, undoHistory, redoHistory } =
    useEditorSession();
  const stamps = useAppStore((state) => state.stamps);
  const presets = useAppStore((state) => state.presets);
  const setCrop = useEditorStore((state) => state.setCrop);
  const setBlurStrength = useEditorStore((state) => state.setBlurStrength);
  const setPenStyle = useEditorStore((state) => state.setPenStyle);
  const addStroke = useEditorStore((state) => state.addStroke);
  const addText = useEditorStore((state) => state.addText);
  const updateText = useEditorStore((state) => state.updateText);
  const removeText = useEditorStore((state) => state.removeText);
  const addStamp = useEditorStore((state) => state.addStamp);
  const updateStamp = useEditorStore((state) => state.updateStamp);
  const removeStamp = useEditorStore((state) => state.removeStamp);
  const selectedElementId = useUiStore((state) => state.selectedElementId);
  const setSelectedElementId = useUiStore((state) => state.setSelectedElementId);
  const toast = useUiStore((state) => state.toast);
  const { startCutout, cancelPolling } = useCutoutJob();
  const setActivePreset = useSessionStore((state) => state.setActivePreset);

  useEffect(() => {
    return () => {
      cancelPolling();
    };
  }, [cancelPolling]);

  const selectedText = useMemo(
    () => editorState.texts.find((item) => item.id === selectedElementId) ?? null,
    [editorState.texts, selectedElementId]
  );
  const selectedStamp = useMemo(
    () => editorState.stamps.find((item) => item.id === selectedElementId) ?? null,
    [editorState.stamps, selectedElementId]
  );

  if (!session) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="page-shell">
      {toast ? <div className={`message ${toast.type}`}>{toast.message}</div> : null}

      <EditorToolbar
        selectedTool={selectedTool}
        previewMode={previewMode}
        onSelectTool={setSelectedTool}
        onTogglePreview={setPreviewMode}
        onCutout={() => void startCutout()}
        onUndo={undoHistory}
        onRedo={redoHistory}
        onSave={openSaveDialog}
        cutoutDisabled={editorState.cutout.status === "QUEUED" || editorState.cutout.status === "RUNNING"}
      />

      <div className="editor-layout">
        <EditorSidebar
          selectedTool={selectedTool}
          crop={editorState.crop}
          blurStrength={editorState.blurStrength}
          penColor={editorState.penColor}
          penThickness={editorState.penThickness}
          stamps={stamps}
          selectedText={selectedText}
          selectedStamp={selectedStamp}
          onCropChange={(patch) => {
            if (!editorState.crop) return;
            setCrop({ ...editorState.crop, ...patch });
            pushHistorySnapshot();
          }}
          onBlurChange={(value) => {
            setBlurStrength(value);
            pushHistorySnapshot();
          }}
          onPenChange={(color, thickness) => setPenStyle(color, thickness)}
          onCreateText={() => {
            const id = `text_${crypto.randomUUID()}`;
            addText({
              id,
              content: "テキスト",
              fontSize: 32,
              fontColor: "#111827",
              x: 60,
              y: 60,
              rotation: 0,
              zOrder: editorState.texts.length,
            });
            setSelectedElementId(id);
            pushHistorySnapshot();
          }}
          onUpdateText={(patch) => {
            if (!selectedText) return;
            updateText(selectedText.id, patch);
            pushHistorySnapshot();
          }}
          onRemoveText={() => {
            if (!selectedText) return;
            removeText(selectedText.id);
            setSelectedElementId(null);
            pushHistorySnapshot();
          }}
          onAddStamp={(stamp) => {
            const id = `stamp_${crypto.randomUUID()}`;
            addStamp({
              id,
              stampId: stamp.stampId,
              imageUrl: stamp.imageUrl,
              x: 80,
              y: 80,
              scaleRatio: 1,
              rotation: 0,
              opacity: 1,
              zOrder: editorState.stamps.length,
              widthPx: stamp.defaultWidthPx,
              heightPx: stamp.defaultHeightPx,
            });
            setSelectedElementId(id);
            pushHistorySnapshot();
          }}
          onUpdateStamp={(patch) => {
            if (!selectedStamp) return;
            updateStamp(selectedStamp.id, patch);
            pushHistorySnapshot();
          }}
          onRemoveStamp={() => {
            if (!selectedStamp) return;
            removeStamp(selectedStamp.id);
            setSelectedElementId(null);
            pushHistorySnapshot();
          }}
        />

        <section className="panel canvas-panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div>
              <h2 className="section-title" style={{ marginBottom: 4 }}>
                写真編集
              </h2>
              <p className="muted" style={{ margin: 0 }}>
                {session.sourceImage.fileName} / {session.canvas.widthPx} x {session.canvas.heightPx}
              </p>
            </div>
            <select
              value={session.activePresetId ?? ""}
              onChange={(event) => setActivePreset(event.target.value || undefined)}
            >
              <option value="">ガイドなし</option>
              {presets.map((preset) => (
                <option key={preset.presetId} value={preset.presetId}>
                  {preset.presetName}
                </option>
              ))}
            </select>
          </div>

          <CutoutStatusBanner status={editorState.cutout.status} errorMessage={editorState.cutout.errorMessage} />

          <CanvasStage
            stageRef={stageRef}
            width={session.canvas.widthPx}
            height={session.canvas.heightPx}
            sourceImageUrl={session.sourceImage.dataUrl}
            crop={editorState.crop}
            cutoutImageUrl={editorState.cutout.resultImageUrl}
            blurStrength={editorState.blurStrength}
            strokes={editorState.strokes}
            texts={editorState.texts}
            stamps={editorState.stamps}
            selectedTool={selectedTool}
            selectedElementId={selectedElementId}
            previewMode={previewMode}
            guideMargin={activePreset?.guideMargin ?? undefined}
            penColor={editorState.penColor}
            penThickness={editorState.penThickness}
            onSelectElement={setSelectedElementId}
            onCommitStroke={(stroke) => {
              addStroke(stroke);
              pushHistorySnapshot();
            }}
            onMoveText={(id, patch) => {
              updateText(id, patch);
              pushHistorySnapshot();
            }}
            onMoveStamp={(id, patch) => {
              updateStamp(id, patch);
              pushHistorySnapshot();
            }}
          />
        </section>
      </div>

      <SaveDialog
        open={saveDialogOpen}
        stage={stageRef.current}
        presets={presets}
        session={session}
        editorState={editorState}
        onClose={(reason) => {
          if (reason === "cancel") {
            useSessionStore.getState().setSessionStatus("EDITING");
          }
          closeSaveDialog();
        }}
      />
    </div>
  );
}
