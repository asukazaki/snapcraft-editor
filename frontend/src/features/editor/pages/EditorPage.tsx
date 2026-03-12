import { useEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { Navigate } from "react-router-dom";
import { useAppStore } from "../../../app/store/appStore";
import { useEditorStore } from "../../../app/store/editorStore";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useUiStore } from "../../../app/store/uiStore";
import { pushHistorySnapshot, resetHistory } from "../services/historyService";
import { useCutoutJob } from "../hooks/useCutoutJob";
import { useEditorSession } from "../hooks/useEditorSession";
import { EditorToolbar } from "../components/EditorToolbar";
import { CutoutStatusBanner } from "../components/CutoutStatusBanner";
import { CanvasStage } from "../components/CanvasStage";
import { EditorSidebar } from "../components/EditorSidebar";
import { SaveDialog } from "../components/SaveDialog";
import { buildCropRectForPreset, clampCropRect } from "../utils/cropFrame";
import { clampImageScale, zoomImageTransform } from "../utils/imageTransform";
import { dedupePresetsByDisplay, getPresetDisplayLabel, resolvePresetOptionId } from "../utils/presetLabel";
import { DEFAULT_TEXT_BOX_HEIGHT_PX, DEFAULT_TEXT_BOX_WIDTH_PX, DEFAULT_TEXT_FONT_FAMILY } from "../../../shared/constants/textStyles";
import { ConcentrationEffectAsset } from "../constants/concentrationEffectAssets";
import { renderExportBlob } from "../services/exportService";
import { useUploadFile } from "../../upload/hooks/useUploadFile";

export function EditorPage() {
  const stageRef = useRef<Konva.Stage | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const {
    session,
    editorState,
    selectedTool,
    cropInteractionMode,
    activePreset,
    previewMode,
    saveDialogOpen,
    setSelectedTool,
    setCropInteractionMode,
    setPreviewMode,
    openSaveDialog,
    closeSaveDialog,
    undoHistory,
    redoHistory,
  } =
    useEditorSession();
  const { loadImageFile } = useUploadFile();
  const stamps = useAppStore((state) => state.stamps);
  const presets = useAppStore((state) => state.presets);
  const createSession = useSessionStore((state) => state.createSession);
  const setCrop = useEditorStore((state) => state.setCrop);
  const resetForImage = useEditorStore((state) => state.resetForImage);
  const replaceAll = useEditorStore((state) => state.replaceAll);
  const setImageTransform = useEditorStore((state) => state.setImageTransform);
  const setCanvasBackgroundColor = useEditorStore((state) => state.setCanvasBackgroundColor);
  const setBlurStrength = useEditorStore((state) => state.setBlurStrength);
  const setPenStyle = useEditorStore((state) => state.setPenStyle);
  const addStroke = useEditorStore((state) => state.addStroke);
  const addText = useEditorStore((state) => state.addText);
  const updateText = useEditorStore((state) => state.updateText);
  const removeText = useEditorStore((state) => state.removeText);
  const addStamp = useEditorStore((state) => state.addStamp);
  const updateStamp = useEditorStore((state) => state.updateStamp);
  const removeStamp = useEditorStore((state) => state.removeStamp);
  const addEffect = useEditorStore((state) => state.addEffect);
  const updateEffect = useEditorStore((state) => state.updateEffect);
  const removeEffect = useEditorStore((state) => state.removeEffect);
  const selectedElementId = useUiStore((state) => state.selectedElementId);
  const setSelectedElementId = useUiStore((state) => state.setSelectedElementId);
  const toast = useUiStore((state) => state.toast);
  const setToast = useUiStore((state) => state.setToast);
  const { startCutout, cancelPolling, markCutoutImageApplied } = useCutoutJob();
  const setActivePreset = useSessionStore((state) => state.setActivePreset);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      cancelPolling();
    };
  }, [cancelPolling]);

  useEffect(() => {
    return () => {
      if (previewImageUrl) {
        URL.revokeObjectURL(previewImageUrl);
      }
    };
  }, [previewImageUrl]);

  useEffect(() => {
    if (!session || !activePreset || editorState.crop) {
      return;
    }
    setCrop(
      buildCropRectForPreset({
        canvasWidth: session.canvas.widthPx,
        canvasHeight: session.canvas.heightPx,
        presetWidth: activePreset.widthPx,
        presetHeight: activePreset.heightPx,
      })
    );
  }, [activePreset, editorState.crop, session, setCrop]);

  const selectedText = useMemo(
    () => editorState.texts.find((item) => item.id === selectedElementId) ?? null,
    [editorState.texts, selectedElementId]
  );
  const selectedStamp = useMemo(
    () => editorState.stamps.find((item) => item.id === selectedElementId) ?? null,
    [editorState.stamps, selectedElementId]
  );
  const selectedEffect = useMemo(
    () => editorState.effects.find((item) => item.id === selectedElementId) ?? null,
    [editorState.effects, selectedElementId]
  );
  const sizePresets = useMemo(() => presets.filter((preset) => preset.category === "LINE_STAMP"), [presets]);
  const visibleSizePresets = useMemo(() => dedupePresetsByDisplay(sizePresets), [sizePresets]);
  const cropGuideLabel = useMemo(() => {
    if (!editorState.crop || previewMode) {
      return null;
    }
    if (activePreset) {
      return getPresetDisplayLabel(activePreset);
    }
    return `自由トリミング / ${editorState.crop.width} x ${editorState.crop.height}`;
  }, [activePreset, editorState.crop, previewMode]);
  const previewDimensions = useMemo(
    () => ({
      width: activePreset?.widthPx ?? editorState.crop?.width ?? session?.canvas.widthPx ?? 0,
      height: activePreset?.heightPx ?? editorState.crop?.height ?? session?.canvas.heightPx ?? 0,
    }),
    [activePreset, editorState.crop, session?.canvas.heightPx, session?.canvas.widthPx]
  );

  useEffect(() => {
    if (!previewMode) {
      setPreviewLoading(false);
      setPreviewError(null);
      setPreviewImageUrl((current) => {
        if (current) {
          URL.revokeObjectURL(current);
        }
        return null;
      });
      return;
    }

    const stage = stageRef.current;
    if (!stage) {
      setPreviewLoading(false);
      setPreviewError("保存プレビューをまだ生成できません。");
      return;
    }

    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError(null);

    const renderPreview = async () => {
      try {
        await new Promise<void>((resolve) => {
          window.requestAnimationFrame(() => resolve());
        });
        const blob = await renderExportBlob(stage, activePreset, {
          format: activePreset?.fileFormat ?? "PNG",
          fileName: "preview",
          crop: editorState.crop,
        });
        if (cancelled) {
          return;
        }
        const nextPreviewUrl = URL.createObjectURL(blob);
        setPreviewImageUrl((current) => {
          if (current) {
            URL.revokeObjectURL(current);
          }
          return nextPreviewUrl;
        });
        setPreviewLoading(false);
      } catch (error) {
        if (cancelled) {
          return;
        }
        setPreviewLoading(false);
        setPreviewError(error instanceof Error ? error.message : "保存プレビューの生成に失敗しました。");
      }
    };

    void renderPreview();

    return () => {
      cancelled = true;
    };
  }, [
    activePreset,
    editorState.blurStrength,
    editorState.canvasBackgroundColor,
    editorState.crop,
    editorState.cutout.resultImageUrl,
    editorState.effects,
    editorState.imageTransform,
    editorState.stamps,
    editorState.strokes,
    editorState.texts,
    previewMode,
  ]);

  if (!session) {
    return <Navigate to="/" replace />;
  }

  const selectValue = resolvePresetOptionId(session.activePresetId, sizePresets);

  const handlePresetChange = (presetId: string) => {
    if (!presetId) {
      setActivePreset(undefined);
      return;
    }

    const preset = sizePresets.find((item) => item.presetId === presetId);
    if (!preset) {
      setActivePreset(undefined);
      return;
    }

    setActivePreset(preset.presetId);
    setSelectedTool("crop");
    setCrop(
      buildCropRectForPreset({
        canvasWidth: session.canvas.widthPx,
        canvasHeight: session.canvas.heightPx,
        presetWidth: preset.widthPx,
        presetHeight: preset.heightPx,
        currentCrop: editorState.crop,
      })
    );
    pushHistorySnapshot();
  };

  const handleImageZoomChange = (scale: number) => {
    const clampedScale = clampImageScale(scale);
    const anchorX = editorState.crop ? editorState.crop.x + editorState.crop.width / 2 : session.canvas.widthPx / 2;
    const anchorY = editorState.crop ? editorState.crop.y + editorState.crop.height / 2 : session.canvas.heightPx / 2;

    setImageTransform(zoomImageTransform(editorState.imageTransform, clampedScale, anchorX, anchorY));
  };

  const addImageEffect = (asset: ConcentrationEffectAsset) => {
    const id = `effect_${crypto.randomUUID()}`;
    const maxWidth = Math.round(session.canvas.widthPx * 0.82);
    const widthPx = Math.min(asset.defaultWidthPx, maxWidth);
    const heightPx = Math.round((asset.defaultHeightPx * widthPx) / asset.defaultWidthPx);

    addEffect({
      id,
      kind: "concentration-image",
      effectAssetId: asset.effectAssetId,
      imageUrl: asset.imageUrl,
      x: Math.round((session.canvas.widthPx - widthPx) / 2),
      y: Math.round((session.canvas.heightPx - heightPx) / 2),
      widthPx,
      heightPx,
      rotation: 0,
      opacity: 0.72,
      zOrder: editorState.effects.length,
      placement: "over-image",
    });
    setSelectedElementId(id);
    pushHistorySnapshot();
  };

  const handleReselectImage = async (file: File) => {
    try {
      cancelPolling();
      const result = await loadImageFile(file);
      createSession(result.session);
      resetForImage(result.crop);
      replaceAll(result.editorState);
      setSelectedElementId(null);
      setCropInteractionMode("frame");
      setSelectedTool("select");
      setPreviewMode(false);
      setActivePreset(undefined);
      resetHistory();
      setToast({ type: "info", message: "画像を再読み込みしました。" });
    } catch (error) {
      setToast({
        type: "error",
        message: error instanceof Error ? error.message : "画像の再読み込みに失敗しました。",
      });
    }
  };

  return (
    <div className="page-shell">
      {toast ? <div className={`message ${toast.type}`}>{toast.message}</div> : null}

      <EditorToolbar
        selectedTool={selectedTool}
        previewMode={previewMode}
        onSelectTool={setSelectedTool}
        onTogglePreview={setPreviewMode}
        onReselectImage={() => imageInputRef.current?.click()}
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
          imageTransform={editorState.imageTransform}
          cropInteractionMode={cropInteractionMode}
          activePreset={activePreset}
          canvasBackgroundColor={editorState.canvasBackgroundColor}
          blurStrength={editorState.blurStrength}
          penColor={editorState.penColor}
          penThickness={editorState.penThickness}
          stamps={stamps}
          selectedText={selectedText}
          selectedStamp={selectedStamp}
          selectedEffect={selectedEffect}
          onCropChange={(patch) => {
            if (!editorState.crop) return;
            setCrop(clampCropRect({ ...editorState.crop, ...patch }, session.canvas.widthPx, session.canvas.heightPx));
            pushHistorySnapshot();
          }}
          onCropInteractionModeChange={setCropInteractionMode}
          onImageZoomChange={handleImageZoomChange}
          onImageZoomChangeCommitted={() => pushHistorySnapshot()}
          onCanvasBackgroundColorChange={(value) => {
            setCanvasBackgroundColor(value);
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
              fontFamily: DEFAULT_TEXT_FONT_FAMILY,
              fontColor: "#111827",
              backgroundStyle: "none",
              backgroundColor: null,
              writingMode: "horizontal",
              boxWidthPx: DEFAULT_TEXT_BOX_WIDTH_PX,
              boxHeightPx: DEFAULT_TEXT_BOX_HEIGHT_PX,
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
          onAddConcentrationEffect={() => {
            const id = `effect_${crypto.randomUUID()}`;
            const widthPx = Math.round(session.canvas.widthPx * 0.72);
            const heightPx = Math.round(session.canvas.heightPx * 0.72);
            addEffect({
              id,
              kind: "concentration",
              x: Math.round((session.canvas.widthPx - widthPx) / 2),
              y: Math.round((session.canvas.heightPx - heightPx) / 2),
              widthPx,
              heightPx,
              rotation: 0,
              opacity: 0.72,
              zOrder: editorState.effects.length,
              placement: "over-image",
              color: "#111111",
              lineCount: 48,
              innerRadiusRatio: 0.2,
              strokeWidthPx: 3,
            });
            setSelectedElementId(id);
            pushHistorySnapshot();
          }}
          onAddImageEffect={addImageEffect}
          onUpdateEffect={(patch) => {
            if (!selectedEffect) return;
            updateEffect(selectedEffect.id, patch);
            pushHistorySnapshot();
          }}
          onRemoveEffect={() => {
            if (!selectedEffect) return;
            removeEffect(selectedEffect.id);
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
              {cropGuideLabel ? <p className="crop-guide-label">トリミング枠: {cropGuideLabel}</p> : null}
            </div>
            <select
              value={selectValue}
              onChange={(event) => handlePresetChange(event.target.value)}
            >
              <option value="">ガイドなし</option>
              {visibleSizePresets.map((preset) => (
                <option key={preset.presetId} value={preset.presetId}>
                  {getPresetDisplayLabel(preset)}
                </option>
              ))}
            </select>
          </div>

          <CutoutStatusBanner cutout={editorState.cutout} />

          <CanvasStage
            stageRef={stageRef}
            width={session.canvas.widthPx}
            height={session.canvas.heightPx}
            sourceImageUrl={session.sourceImage.dataUrl}
            canvasBackgroundColor={editorState.canvasBackgroundColor}
            crop={editorState.crop}
            imageTransform={editorState.imageTransform}
            cropInteractionMode={cropInteractionMode}
            cutoutImageUrl={editorState.cutout.resultImageUrl}
            blurStrength={editorState.blurStrength}
            strokes={editorState.strokes}
            texts={editorState.texts}
            stamps={editorState.stamps}
            effects={editorState.effects}
            activePreset={activePreset}
            selectedTool={selectedTool}
            selectedElementId={selectedElementId}
            previewMode={previewMode}
            previewImageUrl={previewImageUrl}
            previewWidth={previewDimensions.width}
            previewHeight={previewDimensions.height}
            previewLoading={previewLoading}
            previewError={previewError}
            guideMargin={activePreset?.guideMargin ?? undefined}
            penColor={editorState.penColor}
            penThickness={editorState.penThickness}
            onSelectElement={setSelectedElementId}
            onCropChange={(crop) => setCrop(clampCropRect(crop, session.canvas.widthPx, session.canvas.heightPx))}
            onCropChangeCommitted={() => pushHistorySnapshot()}
            onImageTransformChange={setImageTransform}
            onImageTransformChangeCommitted={() => pushHistorySnapshot()}
            onCutoutImageLoaded={markCutoutImageApplied}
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
            onMoveEffect={(id, patch) => {
              updateEffect(id, patch);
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
        activePreset={activePreset}
        onClose={(reason) => {
          if (reason === "cancel") {
            useSessionStore.getState().setSessionStatus("EDITING");
          }
          closeSaveDialog();
        }}
      />

      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void handleReselectImage(file);
          }
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
}
