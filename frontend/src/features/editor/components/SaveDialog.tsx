import { useEffect, useState } from "react";
import Konva from "konva";
import { ExportPresetDto } from "../../../api/dto";
import { EditorSerializableState } from "../../../app/store/editorStore";
import { EditorSession, useSessionStore } from "../../../app/store/sessionStore";
import { useUiStore } from "../../../app/store/uiStore";
import { downloadBlob } from "../../../shared/utils/file";
import { renderExportBlob } from "../services/exportService";
import { createSnapshotArchive } from "../services/snapshotService";
import { validateExportCondition } from "../utils/exportValidation";

type SaveDialogProps = {
  open: boolean;
  stage: Konva.Stage | null;
  presets: ExportPresetDto[];
  session: EditorSession;
  editorState: EditorSerializableState;
  activePreset: ExportPresetDto | null;
  onClose: (reason: "cancel" | "saved") => void;
};

export function SaveDialog({ open, stage, presets, session, editorState, activePreset, onClose }: SaveDialogProps) {
  const [saveType, setSaveType] = useState<"NORMAL" | "PRESET" | "SNAPSHOT">("NORMAL");
  const [format, setFormat] = useState<"PNG" | "JPEG">("PNG");
  const [fileName, setFileName] = useState("edited-image");
  const [issues, setIssues] = useState<Array<{ field: string; message: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const setSessionStatus = useSessionStore((state) => state.setSessionStatus);
  const setToast = useUiStore((state) => state.setToast);

  useEffect(() => {
    if (!open) {
      return;
    }
    setSaveType(activePreset ? "PRESET" : "NORMAL");
    setFormat(activePreset?.fileFormat ?? presets[0]?.fileFormat ?? "PNG");
    setError(null);
    setIssues([]);
  }, [activePreset, open, presets]);

  if (!open) {
    return null;
  }

  const selectedPreset = saveType === "PRESET" ? activePreset : null;

  const handleSave = async () => {
    try {
      setError(null);
      if (saveType === "PRESET" && !selectedPreset) {
        setIssues([{ field: "preset", message: "右上のサイズ選択から保存サイズを選択してください。" }]);
        return;
      }
      const nextIssues = validateExportCondition(editorState, selectedPreset, { format });
      setIssues(nextIssues);
      if (nextIssues.length > 0) {
        return;
      }

      if (saveType === "SNAPSHOT") {
        const blob = await createSnapshotArchive(session, editorState);
        downloadBlob(blob, `${fileName || "snapshot"}.zip`);
        setSessionStatus("SAVED");
        setToast({ type: "info", message: "再編集データを保存しました。" });
        onClose("saved");
        return;
      }

      if (!stage) {
        throw new Error("保存対象のキャンバスが初期化されていません。");
      }

      const blob = await renderExportBlob(stage, selectedPreset, {
        format,
        fileName,
        crop: saveType === "PRESET" ? editorState.crop : null,
      });
      downloadBlob(blob, `${fileName || "edited-image"}.${format.toLowerCase()}`);
      setSessionStatus("SAVED");
      setToast({ type: "info", message: "画像を保存しました。" });
      onClose("saved");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "保存に失敗しました。");
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="panel modal">
        <h2 style={{ marginTop: 0 }}>保存設定</h2>

        {error ? <div className="message error">{error}</div> : null}
        {issues.length > 0 ? (
          <div className="message error">
            <ul style={{ margin: 0, paddingInlineStart: 20 }}>
              {issues.map((issue) => (
                <li key={`${issue.field}-${issue.message}`}>{issue.message}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="field-group">
          <label>保存種別</label>
          <select value={saveType} onChange={(event) => setSaveType(event.target.value as "NORMAL" | "PRESET" | "SNAPSHOT")}>
            <option value="NORMAL">通常保存</option>
            <option value="PRESET">定型フォーマット保存</option>
            <option value="SNAPSHOT">再編集データ保存</option>
          </select>
        </div>

        {saveType === "PRESET" ? (
          <div className="field-group">
            <label>選択中のサイズ</label>
            <div className="panel" style={{ padding: 12, borderRadius: 14 }}>
              {selectedPreset ? (
                <span>
                  {selectedPreset.presetName} ({selectedPreset.widthPx}x{selectedPreset.heightPx})
                </span>
              ) : (
                <span>未選択</span>
              )}
            </div>
          </div>
        ) : null}

        {saveType !== "SNAPSHOT" ? (
          <div className="field-group">
            <label>ファイル形式</label>
            <select value={format} onChange={(event) => setFormat(event.target.value as "PNG" | "JPEG")}>
              <option value="PNG">PNG</option>
              <option value="JPEG">JPEG</option>
            </select>
          </div>
        ) : null}

        <div className="field-group">
          <label>ファイル名</label>
          <input value={fileName} onChange={(event) => setFileName(event.target.value)} />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <button className="secondary" onClick={() => onClose("cancel")}>
            キャンセル
          </button>
          <button onClick={() => void handleSave()}>保存する</button>
        </div>
      </div>
    </div>
  );
}
