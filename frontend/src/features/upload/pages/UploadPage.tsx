import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUploadFile } from "../hooks/useUploadFile";
import { FileDropZone } from "../components/FileDropZone";
import { useSessionStore } from "../../../app/store/sessionStore";
import { useEditorStore } from "../../../app/store/editorStore";
import { useUiStore } from "../../../app/store/uiStore";
import { resetHistory } from "../../editor/services/historyService";
import { ErrorBanner } from "../../../shared/components/ErrorBanner";

export function UploadPage() {
  const navigate = useNavigate();
  const { loadImageFile, loadSnapshotFile } = useUploadFile();
  const createSession = useSessionStore((state) => state.createSession);
  const restoreSession = useSessionStore((state) => state.restoreSession);
  const resetForImage = useEditorStore((state) => state.resetForImage);
  const replaceAll = useEditorStore((state) => state.replaceAll);
  const setSaveDialogOpen = useUiStore((state) => state.setSaveDialogOpen);
  const [error, setError] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const snapshotInputRef = useRef<HTMLInputElement | null>(null);

  const goEditor = () => {
    setSaveDialogOpen(false);
    navigate("/editor");
  };

  const handleImage = async (file: File) => {
    try {
      setError(null);
      const result = await loadImageFile(file);
      createSession(result.session);
      resetForImage(result.crop);
      replaceAll(result.editorState);
      resetHistory();
      goEditor();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "画像の読み込みに失敗しました。");
    }
  };

  const handleSnapshot = async (file: File) => {
    try {
      setError(null);
      const result = await loadSnapshotFile(file);
      restoreSession(result.session);
      replaceAll(result.editorState);
      resetHistory();
      goEditor();
    } catch (snapshotError) {
      setError(snapshotError instanceof Error ? snapshotError.message : "再編集データを読み込めませんでした。");
    }
  };

  const handleDropFile = async (file: File) => {
    if (file.name.endsWith(".zip")) {
      await handleSnapshot(file);
      return;
    }
    await handleImage(file);
  };

  return (
    <div className="page-shell">
      <div className="panel upload-layout">
        <div style={{ marginBottom: 24 }}>
          <p className="muted" style={{ marginBottom: 8 }}>
            Draft フェーズ
          </p>
          <h1 style={{ margin: 0 }}>ブラウザ写真編集アプリ</h1>
          <p className="muted">ローカル画像の編集、切り抜き、描画、テキスト、スタンプ、保存に対応します。</p>
        </div>

        {error ? <ErrorBanner message={error} /> : null}

        <div className="upload-grid">
          <FileDropZone
            onSelectImage={() => imageInputRef.current?.click()}
            onSelectSnapshot={() => snapshotInputRef.current?.click()}
            onDropFile={(file) => void handleDropFile(file)}
          />
          <div className="panel" style={{ padding: 24 }}>
            <h2 className="section-title">利用条件</h2>
            <ul className="list-reset">
              <li>対応形式: PNG / JPEG</li>
              <li>サイズ上限: 10MB</li>
              <li>推奨ブラウザ: 最新 Google Chrome</li>
              <li>保存方式: ローカルダウンロード</li>
            </ul>
          </div>
        </div>
      </div>

      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void handleImage(file);
          }
          event.currentTarget.value = "";
        }}
      />
      <input
        ref={snapshotInputRef}
        type="file"
        accept=".zip"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void handleSnapshot(file);
          }
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
}
