import type { DragEvent } from "react";

type FileDropZoneProps = {
  onSelectImage: () => void;
  onSelectSnapshot: () => void;
  onDropFile: (file: File) => void;
};

export function FileDropZone({ onSelectImage, onSelectSnapshot, onDropFile }: FileDropZoneProps) {
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      onDropFile(file);
    }
  };

  return (
    <div
      className="dropzone"
      onDragOver={(event) => event.preventDefault()}
      onDrop={handleDrop}
      role="button"
      tabIndex={0}
    >
      <h2 style={{ margin: 0 }}>画像をドラッグ&ドロップ</h2>
      <p className="muted">PNG/JPEG を読み込み、編集または再編集データ復元を開始します。</p>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button onClick={onSelectImage}>画像を選択</button>
        <button className="secondary" onClick={onSelectSnapshot}>
          再編集データを選択
        </button>
      </div>
    </div>
  );
}
