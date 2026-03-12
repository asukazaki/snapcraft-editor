import { StampAsset } from "../../../api/dto";

type StampPaletteProps = {
  stamps: StampAsset[];
  onSelect: (stamp: StampAsset) => void;
};

export function StampPalette({ stamps, onSelect }: StampPaletteProps) {
  if (stamps.length === 0) {
    return <p className="muted">利用可能なスタンプはありません。</p>;
  }

  return (
    <div className="stamp-grid">
      {stamps.map((stamp) => (
        <button key={stamp.stampId} className="secondary" onClick={() => onSelect(stamp)}>
          <img src={stamp.imageUrl} alt={stamp.stampName} width={48} height={48} />
          <div>{stamp.stampName}</div>
        </button>
      ))}
    </div>
  );
}
