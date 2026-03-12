import { ToolMode } from "../../../app/store/uiStore";
import { PreviewToggle } from "./PreviewToggle";

type EditorToolbarProps = {
  selectedTool: ToolMode;
  previewMode: boolean;
  onSelectTool: (tool: ToolMode) => void;
  onTogglePreview: (value: boolean) => void;
  onReselectImage: () => void;
  onCutout: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  cutoutDisabled: boolean;
};

const tools: Array<{ id: ToolMode; label: string }> = [
  { id: "select", label: "選択" },
  { id: "crop", label: "トリミング" },
  { id: "pen", label: "ペン" },
  { id: "text", label: "テキスト" },
  { id: "stamp", label: "スタンプ" },
  { id: "effect", label: "集中線" },
  { id: "blur", label: "ぼかし" },
];

export function EditorToolbar({
  selectedTool,
  previewMode,
  onSelectTool,
  onTogglePreview,
  onReselectImage,
  onCutout,
  onUndo,
  onRedo,
  onSave,
  cutoutDisabled,
}: EditorToolbarProps) {
  return (
    <div className="toolbar-sticky">
      <div className="toolbar">
        {tools.map((tool) => (
          <button
            key={tool.id}
            className={tool.id === selectedTool ? undefined : "secondary"}
            onClick={() => onSelectTool(tool.id)}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <div className="toolbar">
        <button className="secondary" onClick={onUndo}>
          元に戻す
        </button>
        <button className="secondary" onClick={onRedo}>
          やり直し
        </button>
        <button onClick={onCutout} disabled={cutoutDisabled}>
          被写体切り抜き
        </button>
        <button className="secondary" type="button" onClick={onReselectImage}>
          画像を再選択
        </button>
        <PreviewToggle previewMode={previewMode} onToggle={onTogglePreview} />
        <button onClick={onSave}>保存</button>
      </div>
    </div>
  );
}
