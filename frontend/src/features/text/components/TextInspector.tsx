import { TextElement } from "../../../app/store/editorStore";
import {
  TEXT_BACKGROUND_OPTIONS,
  TEXT_FONT_PRESETS,
  TEXT_WRITING_MODE_OPTIONS,
  TextBackgroundStyle,
  supportsTextBackgroundColor,
} from "../../../shared/constants/textStyles";

type TextInspectorProps = {
  selectedText: TextElement | null;
  onChange: (patch: Partial<TextElement>) => void;
  onCreate: () => void;
  onRemove: () => void;
};

export function TextInspector({ selectedText, onChange, onCreate, onRemove }: TextInspectorProps) {
  const handleBackgroundStyleChange = (backgroundStyle: TextBackgroundStyle) => {
    if (!selectedText) {
      return;
    }

    onChange({
      backgroundStyle,
      backgroundColor: supportsTextBackgroundColor(backgroundStyle)
        ? (selectedText.backgroundColor ?? "#ffffff")
        : null,
    });
  };

  const backgroundColorEditable = selectedText ? supportsTextBackgroundColor(selectedText.backgroundStyle) : false;

  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button onClick={onCreate}>テキスト追加</button>
        <button className="secondary" onClick={onRemove} disabled={!selectedText}>
          削除
        </button>
      </div>
      {selectedText ? (
        <>
          <div className="field-group">
            <label>文字列</label>
            <textarea value={selectedText.content} onChange={(event) => onChange({ content: event.target.value })} rows={3} />
          </div>
          <div className="field-inline">
            <div className="field-group">
              <label>フォント</label>
              <select value={selectedText.fontFamily} onChange={(event) => onChange({ fontFamily: event.target.value })}>
                {TEXT_FONT_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.fontFamily}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label>文字色</label>
              <input type="color" value={selectedText.fontColor} onChange={(event) => onChange({ fontColor: event.target.value })} />
            </div>
          </div>
          <div className="field-inline">
            <div className="field-group">
              <label>サイズ</label>
              <input
                type="number"
                min={8}
                max={120}
                value={selectedText.fontSize}
                onChange={(event) => onChange({ fontSize: Number(event.target.value) })}
              />
            </div>
            <div className="field-group">
              <label>背景色</label>
              <input
                type="color"
                value={selectedText.backgroundColor ?? "#ffffff"}
                disabled={!backgroundColorEditable}
                onChange={(event) => onChange({ backgroundColor: event.target.value })}
              />
            </div>
          </div>
          <div className="field-inline">
            <div className="field-group">
              <label>吹き出し幅</label>
              <input
                type="number"
                min={80}
                max={800}
                value={selectedText.boxWidthPx}
                onChange={(event) => onChange({ boxWidthPx: Number(event.target.value) })}
              />
            </div>
            <div className="field-group">
              <label>吹き出し高さ</label>
              <input
                type="number"
                min={60}
                max={800}
                value={selectedText.boxHeightPx}
                onChange={(event) => onChange({ boxHeightPx: Number(event.target.value) })}
              />
            </div>
          </div>
          <div className="field-group">
            <label>シェイプ</label>
            <select value={selectedText.backgroundStyle} onChange={(event) => handleBackgroundStyleChange(event.target.value as TextBackgroundStyle)}>
              {TEXT_BACKGROUND_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label>文字方向</label>
            <select value={selectedText.writingMode} onChange={(event) => onChange({ writingMode: event.target.value as TextElement["writingMode"] })}>
              {TEXT_WRITING_MODE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          {!backgroundColorEditable && selectedText.backgroundStyle !== "none" ? (
            <p className="muted" style={{ marginTop: 8 }}>
              画像吹き出しは素材色のまま使用します。
            </p>
          ) : null}
        </>
      ) : (
        <p className="muted">キャンバス上のテキストを選択すると詳細を編集できます。</p>
      )}
    </div>
  );
}
