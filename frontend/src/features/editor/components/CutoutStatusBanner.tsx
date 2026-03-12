import { CutoutState } from "../../../app/store/editorStore";

type CutoutStatusBannerProps = {
  cutout: CutoutState;
};

function formatTime(iso?: string) {
  if (!iso) {
    return null;
  }
  return new Date(iso).toLocaleTimeString("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildSummary(cutout: CutoutState) {
  if (cutout.status === "FAILED") {
    return cutout.errorMessage ?? "切り抜き失敗";
  }
  if (cutout.imageAppliedAt) {
    return "反映済み";
  }
  if (cutout.resultReceivedAt) {
    return "結果受信";
  }
  if (cutout.status === "RUNNING") {
    return "処理中";
  }
  if (cutout.status === "QUEUED") {
    return "送信済み";
  }
  return "未実行";
}

function getStatusLabel(status: CutoutState["status"]) {
  switch (status) {
    case "FAILED":
      return "失敗";
    case "SUCCEEDED":
      return "完了";
    case "RUNNING":
      return "処理中";
    case "QUEUED":
      return "待機";
    default:
      return "未実行";
  }
}

export function CutoutStatusBanner({ cutout }: CutoutStatusBannerProps) {
  if (cutout.status === "IDLE" && !cutout.resultImageUrl) {
    return null;
  }

  const steps = [
    {
      key: "queued",
      label: "送信",
      complete: Boolean(cutout.requestStartedAt),
      active: cutout.status === "QUEUED",
      time: formatTime(cutout.requestStartedAt),
    },
    {
      key: "running",
      label: "処理",
      complete: cutout.status === "RUNNING" || cutout.status === "SUCCEEDED",
      active: cutout.status === "RUNNING",
      time: formatTime(cutout.lastPolledAt),
    },
    {
      key: "received",
      label: "受信",
      complete: Boolean(cutout.resultReceivedAt),
      active: Boolean(cutout.resultReceivedAt) && !cutout.imageAppliedAt,
      time: formatTime(cutout.resultReceivedAt),
    },
    {
      key: "applied",
      label: "反映",
      complete: Boolean(cutout.imageAppliedAt),
      active: false,
      time: formatTime(cutout.imageAppliedAt),
    },
  ];

  return (
    <div className={`cutout-status-card ${cutout.status === "FAILED" ? "error" : ""}`}>
      <div className="cutout-status-header">
        <div className="cutout-status-copy">
          <h3 className="cutout-status-title">切り抜き</h3>
          <p className="cutout-status-summary">{buildSummary(cutout)}</p>
        </div>
        <span className="cutout-status-pill">{getStatusLabel(cutout.status)}</span>
      </div>

      <div className="cutout-step-list">
        {steps.map((step) => (
          <div key={step.key} className={`cutout-step ${step.complete ? "complete" : ""} ${step.active ? "active" : ""}`}>
            <div className="cutout-step-marker">{step.complete ? "OK" : step.active ? "..." : "-"}</div>
            <span>{step.label}</span>
            {step.time ? <span className="cutout-step-time">{step.time}</span> : null}
          </div>
        ))}
      </div>

      {cutout.jobId || cutout.lastPolledAt ? (
        <div className="cutout-status-meta muted">
          {cutout.jobId ? <span>Job: {cutout.jobId}</span> : null}
          {cutout.lastPolledAt ? <span>確認 {formatTime(cutout.lastPolledAt)}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
