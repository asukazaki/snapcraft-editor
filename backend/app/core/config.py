from __future__ import annotations

from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Browser Photo Editor API"
    app_env: str = "development"
    sqlite_url: str = "sqlite:///./backend/data/app.db"
    max_upload_size_bytes: int = 10 * 1024 * 1024
    temp_dir: Path = Path("./backend/data/tmp")
    cutout_result_ttl_minutes: int = 60
    cutout_model_name: str = "isnet-general-use"
    frontend_dist_dir: Path = Path("./frontend/dist")
    default_browser_name: str = "Google Chrome"
    default_browser_version_policy: str = "latest"

    model_config = SettingsConfigDict(env_prefix="PHOTO_EDITOR_", extra="ignore")


settings = Settings()
