from __future__ import annotations

from typing import Optional

from sqlalchemy.orm import Session

from app.core.exceptions import ValidationException
from app.repositories.export_preset_repository import ExportPresetRepository
from app.schemas.export_preset import ExportPresetDto, ExportPresetListResponse, GuideMarginDto


ALLOWED_CATEGORIES = {"NORMAL", "LINE_STAMP"}


class ExportPresetService:
    def __init__(self, db: Session) -> None:
        self.repository = ExportPresetRepository(db)

    def list_presets(self, category: Optional[str] = None) -> ExportPresetListResponse:
        if category and category not in ALLOWED_CATEGORIES:
            raise ValidationException(
                developer_message="category must be one of NORMAL, LINE_STAMP.",
                details=[{"field": "category", "message": "対象外のカテゴリです。"}],
            )
        items = []
        for preset in self.repository.find_active(category):
            guide_margin = None
            if all(
                value is not None
                for value in (
                    preset.guide_margin_top,
                    preset.guide_margin_right,
                    preset.guide_margin_bottom,
                    preset.guide_margin_left,
                )
            ):
                guide_margin = GuideMarginDto(
                    top=int(preset.guide_margin_top),
                    right=int(preset.guide_margin_right),
                    bottom=int(preset.guide_margin_bottom),
                    left=int(preset.guide_margin_left),
                )
            items.append(
                ExportPresetDto(
                    presetId=preset.preset_id,
                    presetName=preset.preset_name,
                    category=preset.category,
                    widthPx=preset.width_px,
                    heightPx=preset.height_px,
                    fileFormat=preset.file_format,
                    transparentRequired=preset.transparent_required,
                    maxFileSizeBytes=preset.max_file_size_bytes,
                    evenSizeRequired=preset.even_size_required,
                    guideMargin=guide_margin,
                )
            )
        return ExportPresetListResponse(items=items)
