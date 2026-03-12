import { ReactNode, useEffect } from "react";
import { fetchAppConfig } from "../../api/appConfigApi";
import { fetchExportPresets } from "../../api/exportPresetApi";
import { StampAsset } from "../../api/dto";
import { useAppStore } from "../store/appStore";
import { ErrorBanner } from "../../shared/components/ErrorBanner";
import { LoadingOverlay } from "../../shared/components/LoadingOverlay";

async function fetchStampManifest(): Promise<StampAsset[]> {
  const response = await fetch("/stamps/manifest.json");
  if (!response.ok) {
    return [];
  }
  return (await response.json()) as StampAsset[];
}

export function AppBootstrap({ children }: { children: ReactNode }) {
  const { isBootstrapping, bootstrapError, setBootstrapData, setBootstrapError, setBootstrapLoading } = useAppStore();

  useEffect(() => {
    const run = async () => {
      try {
        setBootstrapLoading();
        const [appConfig, presetResponse, stamps] = await Promise.all([
          fetchAppConfig(),
          fetchExportPresets(),
          fetchStampManifest(),
        ]);
        setBootstrapData({
          appConfig,
          presets: presetResponse.items,
          stamps,
        });
      } catch (error) {
        setBootstrapError(error instanceof Error ? error.message : "初期データの取得に失敗しました。");
      }
    };

    void run();
  }, [setBootstrapData, setBootstrapError, setBootstrapLoading]);

  if (isBootstrapping) {
    return (
      <div className="page-shell">
        <LoadingOverlay message="アプリ設定を読み込んでいます。" />
      </div>
    );
  }

  if (bootstrapError) {
    return (
      <div className="page-shell">
        <ErrorBanner message={bootstrapError} />
      </div>
    );
  }

  return <>{children}</>;
}
