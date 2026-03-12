from __future__ import annotations

from app.core.config import settings
from app.schemas.app_config import AppConfigResponse, BrowserSupport, FeatureFlags


class AppConfigService:
    def get_app_config(self) -> AppConfigResponse:
        return AppConfigResponse(
            supportedMimeTypes=["image/png", "image/jpeg"],
            maxUploadSizeBytes=settings.max_upload_size_bytes,
            supportedBrowsers=[
                BrowserSupport(
                    name=settings.default_browser_name,
                    versionPolicy=settings.default_browser_version_policy,
                )
            ],
            features=FeatureFlags(
                temporarySave=False,
                serverCutout=True,
                formatPresetSave=True,
            ),
        )
