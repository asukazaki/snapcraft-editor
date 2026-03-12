from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.db.session import get_db_session
from app.schemas.export_preset import ExportPresetListResponse
from app.services.export_preset_service import ExportPresetService

router = APIRouter(prefix="/api", tags=["export-presets"])


@router.get("/export-presets", response_model=ExportPresetListResponse)
def get_export_presets(
    category: Optional[str] = Query(default=None),
    db: Session = Depends(get_db_session),
) -> ExportPresetListResponse:
    return ExportPresetService(db).list_presets(category)
