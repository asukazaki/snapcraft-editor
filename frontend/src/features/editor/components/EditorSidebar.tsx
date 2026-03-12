import { ExportPresetDto, StampAsset } from "../../../api/dto";
import { CropState, PlacedStamp, TextElement } from "../../../app/store/editorStore";
import { ToolMode } from "../../../app/store/uiStore";
import { PenInspector } from "../../drawing/components/PenInspector";
import { StampPalette } from "../../stamps/components/StampPalette";
import { TextInspector } from "../../text/components/TextInspector";

type EditorSidebarProps = {
  selectedTool: ToolMode;
  crop: CropState | null;
  activePreset: ExportPresetDto | null;
  canvasBackgroundColor: string;
  blurStrength: number;
  penColor: string;
  penThickness: number;
  stamps: StampAsset[];
  selectedText: TextElement | null;
  selectedStamp: PlacedStamp | null;
  onCropChange: (patch: Partial<CropState>) => void;
  onCanvasBackgroundColorChange: (value: string) => void;
  onBlurChange: (value: number) => void;
  onPenChange: (color: string, thickness: number) => void;
  onCreateText: () => void;
  onUpdateText: (patch: Partial<TextElement>) => void;
  onRemoveText: () => void;
  onAddStamp: (stamp: StampAsset) => void;
  onUpdateStamp: (patch: Partial<PlacedStamp>) => void;
  onRemoveStamp: () => void;
};

export function EditorSidebar(props: EditorSidebarProps) {
  return (
    <aside className="panel sidebar">
      <h2 className="section-title">編集設定</h2>

      {props.selectedTool === "crop" && props.crop ? (
        <>
          <p className="muted">
            {props.activePreset
              ? `${props.activePreset.presetName} (${props.activePreset.widthPx} x ${props.activePreset.heightPx}) の枠を動かして切り出し位置を調整します。`
              : "右上のサイズ選択で保存サイズを選ぶと、トリミング枠が表示されます。"}
          </p>
          <div className="field-inline">
            <div className="field-group">
              <label>X</label>
              <input type="number" value={props.crop.x} onChange={(event) => props.onCropChange({ x: Number(event.target.value) })} />
            </div>
            <div className="field-group">
              <label>Y</label>
              <input type="number" value={props.crop.y} onChange={(event) => props.onCropChange({ y: Number(event.target.value) })} />
            </div>
          </div>
          <div className="field-inline">
            <div className="field-group">
              <label>幅</label>
              <input
                type="number"
                value={props.crop.width}
                disabled={Boolean(props.activePreset)}
                onChange={(event) => props.onCropChange({ width: Number(event.target.value) })}
              />
            </div>
            <div className="field-group">
              <label>高さ</label>
              <input
                type="number"
                value={props.crop.height}
                disabled={Boolean(props.activePreset)}
                onChange={(event) => props.onCropChange({ height: Number(event.target.value) })}
              />
            </div>
          </div>
        </>
      ) : null}

      {props.selectedTool === "blur" ? (
        <div className="field-group">
          <label>背景ぼかし</label>
          <input type="range" min={0} max={20} value={props.blurStrength} onChange={(event) => props.onBlurChange(Number(event.target.value))} />
        </div>
      ) : null}

      {props.selectedTool === "pen" ? (
        <PenInspector color={props.penColor} thickness={props.penThickness} onChange={props.onPenChange} />
      ) : null}

      {props.selectedTool === "text" ? (
        <TextInspector
          selectedText={props.selectedText}
          onChange={props.onUpdateText}
          onCreate={props.onCreateText}
          onRemove={props.onRemoveText}
        />
      ) : null}

      {props.selectedTool === "stamp" ? (
        <>
          <StampPalette stamps={props.stamps} onSelect={props.onAddStamp} />
          {props.selectedStamp ? (
            <>
              <div className="field-inline" style={{ marginTop: 16 }}>
                <div className="field-group">
                  <label>拡大率</label>
                  <input
                    type="number"
                    step={0.1}
                    min={0.1}
                    max={5}
                    value={props.selectedStamp.scaleRatio}
                    onChange={(event) => props.onUpdateStamp({ scaleRatio: Number(event.target.value) })}
                  />
                </div>
                <div className="field-group">
                  <label>回転</label>
                  <input
                    type="number"
                    step={1}
                    min={-180}
                    max={180}
                    value={props.selectedStamp.rotation}
                    onChange={(event) => props.onUpdateStamp({ rotation: Number(event.target.value) })}
                  />
                </div>
              </div>
              <button className="secondary" onClick={props.onRemoveStamp}>
                選択スタンプを削除
              </button>
            </>
          ) : null}
        </>
      ) : null}

      {props.selectedTool === "select" ? <p className="muted">キャンバス上のテキストやスタンプを選択して移動できます。</p> : null}

      <div className="field-group" style={{ marginTop: 16 }}>
        <label>切り抜き背景色</label>
        <input type="color" value={props.canvasBackgroundColor} onChange={(event) => props.onCanvasBackgroundColorChange(event.target.value)} />
        <p className="muted" style={{ margin: "8px 0 0" }}>
          背景切り抜き後の透過部分に表示する色です。
        </p>
      </div>
    </aside>
  );
}
