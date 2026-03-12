from __future__ import annotations

from typing import Optional

from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.models.export_preset import ExportPreset


class ExportPresetRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def find_active(self, category: Optional[str] = None) -> list[ExportPreset]:
        stmt: Select[tuple[ExportPreset]] = select(ExportPreset).where(ExportPreset.is_active.is_(True))
        if category:
            stmt = stmt.where(ExportPreset.category == category)
        stmt = stmt.order_by(ExportPreset.sort_order.asc(), ExportPreset.preset_name.asc())
        return list(self.db.scalars(stmt))

    def count(self) -> int:
        return len(self.find_active())

    def add_all(self, presets: list[ExportPreset]) -> None:
        self.db.add_all(presets)
        self.db.commit()
