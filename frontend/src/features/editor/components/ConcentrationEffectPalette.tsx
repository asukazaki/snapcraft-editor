import { ConcentrationEffectAsset } from "../constants/concentrationEffectAssets";

type ConcentrationEffectPaletteProps = {
  assets: ConcentrationEffectAsset[];
  onSelect: (asset: ConcentrationEffectAsset) => void;
};

export function ConcentrationEffectPalette({ assets, onSelect }: ConcentrationEffectPaletteProps) {
  if (assets.length === 0) {
    return <p className="muted">利用可能な画像集中線はありません。</p>;
  }

  return (
    <div className="stamp-grid">
      {assets.map((asset) => (
        <button key={asset.effectAssetId} className="secondary" type="button" onClick={() => onSelect(asset)}>
          <img src={asset.imageUrl} alt={asset.effectName} width={48} height={48} />
          <div>{asset.effectName}</div>
        </button>
      ))}
    </div>
  );
}
