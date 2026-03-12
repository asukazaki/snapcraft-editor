import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ToolMode } from "../../../app/store/uiStore";
import { EditorSidebar } from "../components/EditorSidebar";

function renderSidebar(selectedTool: ToolMode) {
  render(
    <EditorSidebar
      selectedTool={selectedTool}
      crop={null}
      imageTransform={{ scale: 1, offsetX: 0, offsetY: 0 }}
      cropInteractionMode="frame"
      activePreset={null}
      canvasBackgroundColor="#ffffff"
      blurStrength={0}
      penColor="#111111"
      penThickness={4}
      stamps={[
        {
          stampId: "stamp_1",
          stampName: "star",
          imageUrl: "/stamps/star.svg",
          defaultWidthPx: 96,
          defaultHeightPx: 96,
        },
      ]}
      selectedText={null}
      selectedStamp={null}
      selectedEffect={null}
      onCropChange={vi.fn()}
      onCropInteractionModeChange={vi.fn()}
      onImageZoomChange={vi.fn()}
      onImageZoomChangeCommitted={vi.fn()}
      onCanvasBackgroundColorChange={vi.fn()}
      onBlurChange={vi.fn()}
      onPenChange={vi.fn()}
      onCreateText={vi.fn()}
      onUpdateText={vi.fn()}
      onRemoveText={vi.fn()}
      onAddStamp={vi.fn()}
      onUpdateStamp={vi.fn()}
      onRemoveStamp={vi.fn()}
      onAddConcentrationEffect={vi.fn()}
      onAddImageEffect={vi.fn()}
      onUpdateEffect={vi.fn()}
      onRemoveEffect={vi.fn()}
    />
  );
}

describe("EditorSidebar", () => {
  it("スタンプタブではスタンプUIのみ表示する", () => {
    renderSidebar("stamp");

    expect(screen.getByText("star")).toBeInTheDocument();
    expect(screen.queryByText("画像集中線")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "手動集中線を追加" })).not.toBeInTheDocument();
  });

  it("集中線タブでは集中線UIのみ表示する", () => {
    renderSidebar("effect");

    expect(screen.getByText("画像集中線")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "手動集中線を追加" })).toBeInTheDocument();
    expect(screen.queryByText("star")).not.toBeInTheDocument();
  });
});
