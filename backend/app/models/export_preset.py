from __future__ import annotations

from typing import Optional

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class ExportPreset(Base):
    __tablename__ = "export_presets"

    preset_id: Mapped[str] = mapped_column(String, primary_key=True)
    preset_name: Mapped[str] = mapped_column(String, nullable=False)
    category: Mapped[str] = mapped_column(String, nullable=False)
    width_px: Mapped[int] = mapped_column(Integer, nullable=False)
    height_px: Mapped[int] = mapped_column(Integer, nullable=False)
    file_format: Mapped[str] = mapped_column(String, nullable=False)
    transparent_required: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    max_file_size_bytes: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    even_size_required: Mapped[Optional[bool]] = mapped_column(Boolean, nullable=True)
    guide_margin_top: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    guide_margin_right: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    guide_margin_bottom: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    guide_margin_left: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    sort_order: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
