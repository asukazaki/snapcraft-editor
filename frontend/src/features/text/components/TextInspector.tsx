import { TextElement } from "../../../app/store/editorStore";
import { TEXT_BACKGROUND_OPTIONS, TEXT_FONT_PRESETS, TextBackgroundStyle } from "../../../shared/constants/textStyles";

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
      backgroundColor: backgroundStyle !== "none" && selectedText.backgroundColor === null ? "#ffffff" : selectedText.backgroundColor,
    });
  };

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
                onChange={(event) => onChange({ backgroundColor: event.target.value })}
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
        </>
      ) : (
        <p className="muted">キャンバス上のテキストを選択すると詳細を編集できます。</p>
      )}
    </div>
  );
}
