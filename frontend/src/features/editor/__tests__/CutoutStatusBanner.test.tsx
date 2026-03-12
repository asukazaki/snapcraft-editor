import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CutoutStatusBanner } from "../components/CutoutStatusBanner";

describe("CutoutStatusBanner", () => {
  it("未実行で結果画像もない場合は表示しない", () => {
    const { container } = render(<CutoutStatusBanner cutout={{ status: "IDLE" }} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("完了時は簡易な状態表示を出す", () => {
    render(
      <CutoutStatusBanner
        cutout={{
          status: "SUCCEEDED",
          jobId: "job_123",
          requestStartedAt: "2026-03-12T06:23:30.000Z",
          lastPolledAt: "2026-03-12T06:23:33.000Z",
          resultReceivedAt: "2026-03-12T06:23:33.000Z",
          imageAppliedAt: "2026-03-12T06:23:33.000Z",
          resultImageUrl: "/cutout.png",
        }}
      />
    );

    expect(screen.getByText("切り抜き")).toBeInTheDocument();
    expect(screen.getByText("反映済み")).toBeInTheDocument();
    expect(screen.getByText("完了")).toBeInTheDocument();
    expect(screen.getByText("送信")).toBeInTheDocument();
    expect(screen.getByText("処理")).toBeInTheDocument();
    expect(screen.getByText("受信")).toBeInTheDocument();
    expect(screen.getByText("反映")).toBeInTheDocument();
    expect(screen.getByText("Job: job_123")).toBeInTheDocument();
  });
});
