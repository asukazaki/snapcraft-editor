from __future__ import annotations

from typing import Optional

from pathlib import Path

from app.core.config import settings


class FileStorageService:
    def __init__(self) -> None:
        self.temp_dir = settings.temp_dir
        self.temp_dir.mkdir(parents=True, exist_ok=True)

    def save_input_image(self, job_id: str, raw_bytes: bytes, mime_type: str) -> str:
        suffix = ".png" if mime_type == "image/png" else ".jpg"
        path = self.temp_dir / f"{job_id}_input{suffix}"
        path.write_bytes(raw_bytes)
        return str(path)

    def build_result_path(self, job_id: str) -> str:
        return str(self.temp_dir / f"{job_id}_result.png")

    def delete_file_if_exists(self, path: Optional[str]) -> None:
        if not path:
            return
        file_path = Path(path)
        if file_path.exists():
            file_path.unlink()
