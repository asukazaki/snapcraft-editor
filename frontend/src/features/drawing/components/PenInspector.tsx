type PenInspectorProps = {
  color: string;
  thickness: number;
  onChange: (color: string, thickness: number) => void;
};

export function PenInspector({ color, thickness, onChange }: PenInspectorProps) {
  return (
    <>
      <div className="field-inline">
        <div className="field-group">
          <label>色</label>
          <input type="color" value={color} onChange={(event) => onChange(event.target.value, thickness)} />
        </div>
        <div className="field-group">
          <label>太さ</label>
          <input type="range" min={1} max={24} value={thickness} onChange={(event) => onChange(color, Number(event.target.value))} />
        </div>
      </div>
      <p className="muted">キャンバス上でドラッグすると描画します。</p>
    </>
  );
}
