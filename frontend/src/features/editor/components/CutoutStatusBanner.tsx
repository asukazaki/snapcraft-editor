import { CutoutState } from "../../../app/store/editorStore";

type CutoutStatusBannerProps = {
  cutout: CutoutState;
};

function formatTime(iso?: string) {
  if (!iso) {
    return "未";
  }
  return new Date(iso).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function buildSummary(cutout: CutoutState) {
  if (cutout.status === "FAILED") {
    return cutout.errorMessage ?? "切り抜き処理に失敗しました。再実行してください。";
  }
  if (cutout.imageAppliedAt) {
    return "切り抜き結果を受信し、キャンバス画像を差し替えました。";
  }
  if (cutout.resultReceivedAt) {
    return "切り抜き結果を受信しました。キャンバスへ反映しています。";
  }
  if (cutout.status === "RUNNING") {
    return "サーバーで背景切り抜きを処理しています。";
  }
  if (cutout.status === "QUEUED") {
    return "切り抜きジョブを受け付けました。サーバーへ送信済みです。";
  }
  return "切り抜きは未実行です。";
}

export function CutoutStatusBanner({ cutout }: CutoutStatusBannerProps) {
  if (cutout.status === "IDLE" && !cutout.resultImageUrl) {
    return null;
  }

  const steps = [
    {
      key: "queued",
      label: "画像送信",
      complete: Boolean(cutout.requestStartedAt),
      active: cutout.status === "QUEUED",
      time: formatTime(cutout.requestStartedAt),
    },
    {
      key: "running",
      label: "サーバー処理",
      complete: cutout.status === "RUNNING" || cutout.status === "SUCCEEDED",
      active: cutout.status === "RUNNING",
      time: formatTime(cutout.lastPolledAt),
    },
    {
      key: "received",
      label: "結果受信",
      complete: Boolean(cutout.resultReceivedAt),
      active: Boolean(cutout.resultReceivedAt) && !cutout.imageAppliedAt,
      time: formatTime(cutout.resultReceivedAt),
    },
    {
      key: "applied",
      label: "画像差し替え",
      complete: Boolean(cutout.imageAppliedAt),
      active: false,
      time: formatTime(cutout.imageAppliedAt),
    },
  ];

  return (
    <div className={`cutout-status-card ${cutout.status === "FAILED" ? "error" : ""}`}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "0.98rem" }}>被写体切り抜きの状態</h3>
          <p style={{ margin: "6px 0 0" }}>{buildSummary(cutout)}</p>
        </div>
        <span className="cutout-status-pill">{cutout.status}</span>
      </div>

      <div className="cutout-step-grid">
        {steps.map((step) => (
          <div key={step.key} className={`cutout-step ${step.complete ? "complete" : ""} ${step.active ? "active" : ""}`}>
            <div className="cutout-step-marker">{step.complete ? "OK" : step.active ? "..." : "-"}</div>
            <div>
              <div>{step.label}</div>
              <div className="muted">時刻: {step.time}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="muted" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <span>ジョブID: {cutout.jobId ?? "未発行"}</span>
        <span>最終確認: {formatTime(cutout.lastPolledAt)}</span>
      </div>
    </div>
  );
}
