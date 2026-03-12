from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.export_preset import ExportPreset
from app.repositories.export_preset_repository import ExportPresetRepository


def seed_export_presets(db: Session) -> None:
    repository = ExportPresetRepository(db)
    if repository.count() > 0:
        return

    repository.add_all(
        [
            ExportPreset(
                preset_id="normal_default",
                preset_name="通常保存",
                category="NORMAL",
                width_px=1024,
                height_px=1024,
                file_format="PNG",
                transparent_required=False,
                max_file_size_bytes=None,
                even_size_required=False,
                guide_margin_top=None,
                guide_margin_right=None,
                guide_margin_bottom=None,
                guide_margin_left=None,
                sort_order=1,
                is_active=True,
            ),
            ExportPreset(
                preset_id="line_stamp_main",
                preset_name="LINE メイン画像",
                category="LINE_STAMP",
                width_px=240,
                height_px=240,
                file_format="PNG",
                transparent_required=True,
                max_file_size_bytes=1048576,
                even_size_required=True,
                guide_margin_top=12,
                guide_margin_right=12,
                guide_margin_bottom=12,
                guide_margin_left=12,
                sort_order=2,
                is_active=True,
            ),
            ExportPreset(
                preset_id="line_stamp_tab",
                preset_name="LINE タブ画像",
                category="LINE_STAMP",
                width_px=96,
                height_px=74,
                file_format="PNG",
                transparent_required=True,
                max_file_size_bytes=1048576,
                even_size_required=True,
                guide_margin_top=8,
                guide_margin_right=8,
                guide_margin_bottom=8,
                guide_margin_left=8,
                sort_order=3,
                is_active=True,
            ),
        ]
    )
