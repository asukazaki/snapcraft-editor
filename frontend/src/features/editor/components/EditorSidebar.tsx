import { ExportPresetDto, StampAsset } from "../../../api/dto";
import { CropState, ImageTransformState, PlacedStamp, TextElement } from "../../../app/store/editorStore";
import { CropInteractionMode, ToolMode } from "../../../app/store/uiStore";
import { PenInspector } from "../../drawing/components/PenInspector";
import { StampPalette } from "../../stamps/components/StampPalette";
import { TextInspector } from "../../text/components/TextInspector";
import { getPresetDisplayLabel } from "../utils/presetLabel";

type EditorSidebarProps = {
  selectedTool: ToolMode;
  crop: CropState | null;
  imageTransform: ImageTransformState;
  cropInteractionMode: CropInteractionMode;
  activePreset: ExportPresetDto | null;
  canvasBackgroundColor: string;
  blurStrength: number;
  penColor: string;
  penThickness: number;
  stamps: StampAsset[];
  selectedText: TextElement | null;
  selectedStamp: PlacedStamp | null;
  onCropChange: (patch: Partial<CropState>) => void;
  onCropInteractionModeChange: (mode: CropInteractionMode) => void;
  onImageZoomChange: (scale: number) => void;
  onImageZoomChangeCommitted: () => void;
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
              ? `${getPresetDisplayLabel(props.activePreset)} の固定枠に対して、枠移動と画像移動を切り替えて位置を合わせます。`
              : "自由トリミングでは枠移動、画像移動、上下左右と四隅ハンドルのサイズ調整ができます。"}
          </p>
          <div className="field-group">
            <label>トリミング操作</label>
            <div className="field-inline">
              <button
                className={props.cropInteractionMode === "frame" ? undefined : "secondary"}
                type="button"
                onClick={() => props.onCropInteractionModeChange("frame")}
              >
                枠を動かす
              </button>
              <button
                className={props.cropInteractionMode === "image" ? undefined : "secondary"}
                type="button"
                onClick={() => props.onCropInteractionModeChange("image")}
              >
                画像を動かす
              </button>
            </div>
          </div>
          <div className="field-group">
            <label>画像ズーム</label>
            <input
              type="range"
              min={0.25}
              max={4}
              step={0.05}
              value={props.imageTransform.scale}
              onChange={(event) => props.onImageZoomChange(Number(event.target.value))}
              onMouseUp={props.onImageZoomChangeCommitted}
              onTouchEnd={props.onImageZoomChangeCommitted}
            />
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
              <span className="muted">{Math.round(props.imageTransform.scale * 100)}%</span>
              <button
                className="secondary"
                type="button"
                onClick={() => {
                  props.onImageZoomChange(1);
                  props.onImageZoomChangeCommitted();
                }}
              >
                100% に戻す
              </button>
            </div>
            <p className="muted" style={{ margin: 0 }}>
              画像移動モード中はキャンバス上をドラッグして位置を合わせます。
            </p>
          </div>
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
