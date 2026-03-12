from __future__ import annotations

from pydantic import BaseModel


class BrowserSupport(BaseModel):
    name: str
    versionPolicy: str


class FeatureFlags(BaseModel):
    temporarySave: bool
    serverCutout: bool
    formatPresetSave: bool


class AppConfigResponse(BaseModel):
    supportedMimeTypes: list[str]
    maxUploadSizeBytes: int
    supportedBrowsers: list[BrowserSupport]
    features: FeatureFlags
