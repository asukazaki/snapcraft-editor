import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { fetchAppConfig } from "../../api/appConfigApi";
import { fetchExportPresets } from "../../api/exportPresetApi";
import { useAppStore } from "../store/appStore";
import { AppBootstrap } from "../providers/AppBootstrap";

vi.mock("../../api/appConfigApi", () => ({
  fetchAppConfig: vi.fn(),
}));

vi.mock("../../api/exportPresetApi", () => ({
  fetchExportPresets: vi.fn(),
}));

const mockedFetchAppConfig = vi.mocked(fetchAppConfig);
const mockedFetchExportPresets = vi.mocked(fetchExportPresets);

describe("AppBootstrap", () => {
  it("読込中はローディング表示だけを描画する", () => {
    mockedFetchAppConfig.mockReturnValue(new Promise(() => {}));
    mockedFetchExportPresets.mockReturnValue(new Promise(() => {}));
    vi.stubGlobal("fetch", vi.fn().mockReturnValue(new Promise(() => {})));

    render(
      <AppBootstrap>
        <div>child</div>
      </AppBootstrap>
    );

    expect(screen.getByText("アプリ設定を読み込んでいます。")).toBeInTheDocument();
    expect(screen.queryByText("child")).not.toBeInTheDocument();
  });

  it("初期データ取得に成功したらストア初期化後に子要素を描画する", async () => {
    mockedFetchAppConfig.mockResolvedValue({
      supportedMimeTypes: ["image/png", "image/jpeg"],
      maxUploadSizeBytes: 10 * 1024 * 1024,
      supportedBrowsers: [],
      features: {
        temporarySave: false,
        serverCutout: true,
        formatPresetSave: true,
      },
    });
    mockedFetchExportPresets.mockResolvedValue({
      items: [
        {
          presetId: "preset_1",
          presetName: "通常",
          category: "NORMAL",
          widthPx: 800,
          heightPx: 600,
          fileFormat: "PNG",
        },
      ],
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue([
          {
            stampId: "stamp_1",
            stampName: "star",
            imageUrl: "/stamps/star.svg",
            defaultWidthPx: 120,
            defaultHeightPx: 120,
          },
        ]),
      })
    );

    render(
      <AppBootstrap>
        <div>child</div>
      </AppBootstrap>
    );

    await waitFor(() => {
      expect(screen.getByText("child")).toBeInTheDocument();
    });

    expect(useAppStore.getState()).toMatchObject({
      isBootstrapping: false,
      bootstrapError: null,
      presets: [
        {
          presetId: "preset_1",
          presetName: "通常",
          category: "NORMAL",
          widthPx: 800,
          heightPx: 600,
          fileFormat: "PNG",
        },
      ],
      stamps: [
        {
          stampId: "stamp_1",
          stampName: "star",
          imageUrl: "/stamps/star.svg",
          defaultWidthPx: 120,
          defaultHeightPx: 120,
        },
      ],
    });
  });

  it("API 取得に失敗したらエラーバナーを表示して子要素を描画しない", async () => {
    mockedFetchAppConfig.mockRejectedValue(new Error("初期設定の取得に失敗しました。"));
    mockedFetchExportPresets.mockResolvedValue({ items: [] });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: vi.fn().mockResolvedValue([]),
      })
    );

    render(
      <AppBootstrap>
        <div>child</div>
      </AppBootstrap>
    );

    await waitFor(() => {
      expect(screen.getByText("初期設定の取得に失敗しました。")).toBeInTheDocument();
    });

    expect(screen.queryByText("child")).not.toBeInTheDocument();
    expect(useAppStore.getState()).toMatchObject({
      isBootstrapping: false,
      bootstrapError: "初期設定の取得に失敗しました。",
    });
  });

  it("スタンプマニフェストだけ失敗した場合は空配列で継続する", async () => {
    mockedFetchAppConfig.mockResolvedValue({
      supportedMimeTypes: ["image/png", "image/jpeg"],
      maxUploadSizeBytes: 10 * 1024 * 1024,
      supportedBrowsers: [],
      features: {
        temporarySave: false,
        serverCutout: true,
        formatPresetSave: true,
      },
    });
    mockedFetchExportPresets.mockResolvedValue({ items: [] });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
      })
    );

    render(
      <AppBootstrap>
        <div>child</div>
      </AppBootstrap>
    );

    await waitFor(() => {
      expect(screen.getByText("child")).toBeInTheDocument();
    });

    expect(useAppStore.getState()).toMatchObject({
      isBootstrapping: false,
      bootstrapError: null,
      stamps: [],
    });
  });
});
