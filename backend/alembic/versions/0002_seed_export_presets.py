"""seed export presets

Revision ID: 0002
Revises: 0001
Create Date: 2026-03-11
"""

from __future__ import annotations

from alembic import op
import sqlalchemy as sa


revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


export_presets = sa.table(
    "export_presets",
    sa.column("preset_id", sa.String()),
    sa.column("preset_name", sa.String()),
    sa.column("category", sa.String()),
    sa.column("width_px", sa.Integer()),
    sa.column("height_px", sa.Integer()),
    sa.column("file_format", sa.String()),
    sa.column("transparent_required", sa.Boolean()),
    sa.column("max_file_size_bytes", sa.Integer()),
    sa.column("even_size_required", sa.Boolean()),
    sa.column("guide_margin_top", sa.Integer()),
    sa.column("guide_margin_right", sa.Integer()),
    sa.column("guide_margin_bottom", sa.Integer()),
    sa.column("guide_margin_left", sa.Integer()),
    sa.column("sort_order", sa.Integer()),
    sa.column("is_active", sa.Boolean()),
)


def upgrade() -> None:
    op.bulk_insert(
        export_presets,
        [
            {
                "preset_id": "normal_default",
                "preset_name": "通常保存",
                "category": "NORMAL",
                "width_px": 1024,
                "height_px": 1024,
                "file_format": "PNG",
                "transparent_required": False,
                "max_file_size_bytes": None,
                "even_size_required": False,
                "guide_margin_top": None,
                "guide_margin_right": None,
                "guide_margin_bottom": None,
                "guide_margin_left": None,
                "sort_order": 1,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_main",
                "preset_name": "LINE メイン画像",
                "category": "LINE_STAMP",
                "width_px": 240,
                "height_px": 240,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 12,
                "guide_margin_right": 12,
                "guide_margin_bottom": 12,
                "guide_margin_left": 12,
                "sort_order": 10,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_pack_8",
                "preset_name": "LINE スタンプ画像 8個",
                "category": "LINE_STAMP",
                "width_px": 370,
                "height_px": 320,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 16,
                "guide_margin_right": 16,
                "guide_margin_bottom": 16,
                "guide_margin_left": 16,
                "sort_order": 20,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_max",
                "preset_name": "LINE スタンプ画像 最大",
                "category": "LINE_STAMP",
                "width_px": 370,
                "height_px": 320,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 16,
                "guide_margin_right": 16,
                "guide_margin_bottom": 16,
                "guide_margin_left": 16,
                "sort_order": 21,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_pack_16",
                "preset_name": "LINE スタンプ画像 16個",
                "category": "LINE_STAMP",
                "width_px": 370,
                "height_px": 320,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 16,
                "guide_margin_right": 16,
                "guide_margin_bottom": 16,
                "guide_margin_left": 16,
                "sort_order": 22,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_pack_24",
                "preset_name": "LINE スタンプ画像 24個",
                "category": "LINE_STAMP",
                "width_px": 370,
                "height_px": 320,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 16,
                "guide_margin_right": 16,
                "guide_margin_bottom": 16,
                "guide_margin_left": 16,
                "sort_order": 23,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_pack_32",
                "preset_name": "LINE スタンプ画像 32個",
                "category": "LINE_STAMP",
                "width_px": 370,
                "height_px": 320,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 16,
                "guide_margin_right": 16,
                "guide_margin_bottom": 16,
                "guide_margin_left": 16,
                "sort_order": 24,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_pack_40",
                "preset_name": "LINE スタンプ画像 40個",
                "category": "LINE_STAMP",
                "width_px": 370,
                "height_px": 320,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 16,
                "guide_margin_right": 16,
                "guide_margin_bottom": 16,
                "guide_margin_left": 16,
                "sort_order": 25,
                "is_active": True,
            },
            {
                "preset_id": "line_stamp_tab",
                "preset_name": "LINE トークルームタブ画像",
                "category": "LINE_STAMP",
                "width_px": 96,
                "height_px": 74,
                "file_format": "PNG",
                "transparent_required": True,
                "max_file_size_bytes": 1048576,
                "even_size_required": True,
                "guide_margin_top": 8,
                "guide_margin_right": 8,
                "guide_margin_bottom": 8,
                "guide_margin_left": 8,
                "sort_order": 30,
                "is_active": True,
            },
        ],
    )


def downgrade() -> None:
    op.execute("DELETE FROM export_presets")
