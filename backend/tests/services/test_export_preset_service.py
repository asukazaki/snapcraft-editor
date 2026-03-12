from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.base import Base
from app.db.session import engine
from app.models.export_preset import ExportPreset
from app.services.bootstrap_service import build_default_export_presets
from app.services.export_preset_service import ExportPresetService


def test_list_presets_filters_by_category() -> None:
    Base.metadata.create_all(bind=engine)
    with Session(engine) as db:
        db.add(
            ExportPreset(
                preset_id="test_normal",
                preset_name="Test",
                category="NORMAL",
                width_px=100,
                height_px=100,
                file_format="PNG",
                transparent_required=False,
                max_file_size_bytes=None,
                even_size_required=False,
                guide_margin_top=None,
                guide_margin_right=None,
                guide_margin_bottom=None,
                guide_margin_left=None,
                sort_order=999,
                is_active=True,
            )
        )
        db.commit()
        response = ExportPresetService(db).list_presets("NORMAL")
        assert any(item.presetId == "test_normal" for item in response.items)


def test_default_line_presets_include_requested_sizes() -> None:
    preset_ids = {preset.preset_id for preset in build_default_export_presets()}

    assert "line_stamp_main" in preset_ids
    assert "line_stamp_pack_8" in preset_ids
    assert "line_stamp_max" in preset_ids
    assert "line_stamp_pack_16" in preset_ids
    assert "line_stamp_pack_24" in preset_ids
    assert "line_stamp_pack_32" in preset_ids
    assert "line_stamp_pack_40" in preset_ids
    assert "line_stamp_tab" in preset_ids
