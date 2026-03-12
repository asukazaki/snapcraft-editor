type PreviewToggleProps = {
  previewMode: boolean;
  onToggle: (value: boolean) => void;
};

export function PreviewToggle({ previewMode, onToggle }: PreviewToggleProps) {
  return (
    <button className="secondary" onClick={() => onToggle(!previewMode)}>
      {previewMode ? "編集表示へ戻す" : "プレビュー表示"}
    </button>
  );
}
