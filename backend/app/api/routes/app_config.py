from __future__ import annotations

from fastapi import APIRouter

from app.schemas.app_config import AppConfigResponse
from app.services.app_config_service import AppConfigService

router = APIRouter(prefix="/api", tags=["app-config"])


@router.get("/app-config", response_model=AppConfigResponse)
def get_app_config() -> AppConfigResponse:
    return AppConfigService().get_app_config()
