import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EditorToolbar } from "../components/EditorToolbar";

describe("EditorToolbar", () => {
  it("ツール行と操作行をまとめて固定表示用コンテナに入れる", () => {
    const { container } = render(
      <EditorToolbar
        selectedTool="select"
        previewMode={false}
        onSelectTool={vi.fn()}
        onTogglePreview={vi.fn()}
        onReselectImage={vi.fn()}
        onCutout={vi.fn()}
        onUndo={vi.fn()}
        onRedo={vi.fn()}
        onSave={vi.fn()}
        cutoutDisabled={false}
      />
    );

    const stickyContainer = container.querySelector(".toolbar-sticky");
    expect(stickyContainer).not.toBeNull();
    expect(stickyContainer?.querySelectorAll(".toolbar")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "選択" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "元に戻す" })).toBeInTheDocument();
  });
});
