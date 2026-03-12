export function LoadingOverlay({ message }: { message: string }) {
  return (
    <div className="panel" style={{ padding: "20px", textAlign: "center" }}>
      <p>{message}</p>
    </div>
  );
}
