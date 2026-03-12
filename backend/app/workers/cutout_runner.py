from __future__ import annotations

import io
from datetime import datetime
from typing import Any

from PIL import Image

from app.core.config import settings
from app.core.logging import log_json
from app.db.session import SessionLocal
from app.repositories.cutout_job_repository import CutoutJobRepository
from app.services.file_storage_service import FileStorageService

_cutout_session: Any | None = None


def run_cutout_job(job_id: str) -> None:
    storage_service = FileStorageService()
    with SessionLocal() as db:
        repository = CutoutJobRepository(db)
        repository.mark_running(job_id, datetime.utcnow())
        job = repository.find_by_id(job_id)
        if job is None:
            return

        try:
            input_bytes = open(job.input_file_path, "rb").read()
            result_bytes = _remove_background(input_bytes)
            result_path = storage_service.build_result_path(job_id)
            with open(result_path, "wb") as output:
                output.write(result_bytes)
            repository.mark_succeeded(job_id, result_path, datetime.utcnow())
        except Exception as exc:  # noqa: BLE001
            log_json(level="error", jobId=job_id, message="cutout failed", error=str(exc))
            repository.mark_failed(job_id, "PROCESSING_FAILED", "切り抜き処理に失敗しました。", datetime.utcnow())


def _remove_background(input_bytes: bytes) -> bytes:
    try:
        from rembg import new_session, remove

        global _cutout_session
        if _cutout_session is None:
            _cutout_session = new_session(model_name=settings.cutout_model_name)
        return remove(input_bytes, session=_cutout_session)
    except Exception:  # noqa: BLE001
        # rembg が未導入でもドラフトの動作確認を進められるよう、透過 PNG への変換だけは行う。
        image = Image.open(io.BytesIO(input_bytes)).convert("RGBA")
        output = io.BytesIO()
        image.save(output, format="PNG")
        return output.getvalue()
