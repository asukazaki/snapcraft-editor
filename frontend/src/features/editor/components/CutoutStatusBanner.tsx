type CutoutStatusBannerProps = {
  status: "IDLE" | "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED";
  errorMessage?: string;
};

export function CutoutStatusBanner({ status, errorMessage }: CutoutStatusBannerProps) {
  if (status === "IDLE") {
    return null;
  }
  if (status === "FAILED") {
    return <div className="message error">{errorMessage ?? "切り抜き処理に失敗しました。再実行してください。"}</div>;
  }
  const label =
    status === "QUEUED" ? "切り抜きジョブを作成しました。" : status === "RUNNING" ? "切り抜きを処理しています。" : "切り抜きを反映しました。";
  return <div className="message info">{label}</div>;
}
