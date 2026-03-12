from __future__ import annotations

from typing import Optional

from pydantic import BaseModel


class GuideMarginDto(BaseModel):
    top: int
    right: int
    bottom: int
    left: int


class ExportPresetDto(BaseModel):
    presetId: str
    presetName: str
    category: str
    widthPx: int
    heightPx: int
    fileFormat: str
    transparentRequired: Optional[bool] = None
    maxFileSizeBytes: Optional[int] = None
    evenSizeRequired: Optional[bool] = None
    guideMargin: Optional[GuideMarginDto] = None


class ExportPresetListResponse(BaseModel):
    items: list[ExportPresetDto]
