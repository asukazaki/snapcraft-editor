type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ open, title, description, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop">
      <div className="panel modal">
        <h3>{title}</h3>
        <p>{description}</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button className="secondary" onClick={onCancel}>
            キャンセル
          </button>
          <button onClick={onConfirm}>実行する</button>
        </div>
      </div>
    </div>
  );
}
