from __future__ import annotations

import base64
import uuid
from datetime import datetime, timedelta

from fastapi import BackgroundTasks
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.exceptions import (
    ConflictException,
    NotFoundException,
    PayloadTooLargeException,
    UnsupportedMediaException,
)
from app.models.cutout_job import CutoutJob
from app.repositories.cutout_job_repository import CutoutJobRepository
from app.schemas.cutout_job import CutoutJobCreateRequest, CutoutJobResponse, ResultImageRefDto
from app.services.file_storage_service import FileStorageService
from app.workers.cutout_runner import run_cutout_job


class CutoutService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repository = CutoutJobRepository(db)
        self.storage_service = FileStorageService()

    def create_job(self, payload: CutoutJobCreateRequest, background_tasks: BackgroundTasks) -> CutoutJobResponse:
        if payload.sourceImageMimeType not in ("image/png", "image/jpeg"):
            raise UnsupportedMediaException("sourceImageMimeType must be image/png or image/jpeg.")
        if payload.processingMode != "AUTO_SUBJECT":
            raise UnsupportedMediaException("processingMode must be AUTO_SUBJECT.")

        if self.repository.find_running_by_session(payload.sessionId):
            raise ConflictException("Cutout job already running for session.")

        raw_bytes = self._decode_base64(payload.sourceImageBase64)
        if len(raw_bytes) > settings.max_upload_size_bytes:
            raise PayloadTooLargeException("Decoded image exceeds max upload size.")

        job_id = f"job_{uuid.uuid4().hex}"
        input_path = self.storage_service.save_input_image(job_id, raw_bytes, payload.sourceImageMimeType)
        job = CutoutJob(
            cutout_job_id=job_id,
            session_id=payload.sessionId,
            source_image_name=payload.sourceImageName,
            source_image_mime_type=payload.sourceImageMimeType,
            job_status="QUEUED",
            input_file_path=input_path,
            result_file_path=None,
            error_code=None,
            error_message=None,
            requested_at=datetime.utcnow(),
            started_at=None,
            completed_at=None,
            expires_at=datetime.utcnow() + timedelta(minutes=settings.cutout_result_ttl_minutes),
        )
        self.repository.create(job)
        background_tasks.add_task(run_cutout_job, job_id)
        return CutoutJobResponse(cutoutJobId=job_id, jobStatus="QUEUED")

    def get_job(self, job_id: str) -> CutoutJobResponse:
        job = self.repository.find_by_id(job_id)
        if job is None:
            raise NotFoundException(f"Cutout job not found: {job_id}")
        result_ref = None
        if job.job_status == "SUCCEEDED":
            result_ref = ResultImageRefDto(
                mimeType="image/png",
                downloadUrl=f"/api/cutout-jobs/{job.cutout_job_id}/result",
            )
        return CutoutJobResponse(
            cutoutJobId=job.cutout_job_id,
            jobStatus=job.job_status,
            resultImageRef=result_ref,
            errorCode=job.error_code,
            errorMessage=job.error_message,
        )

    def get_result_path(self, job_id: str) -> str:
        job = self.repository.find_by_id(job_id)
        if job is None:
            raise NotFoundException(f"Cutout job not found: {job_id}")
        if job.job_status != "SUCCEEDED" or not job.result_file_path:
            raise ConflictException(
                developer_message=f"Cutout job {job_id} is not completed.",
                user_message="切り抜きはまだ完了していません。",
            )
        return job.result_file_path

    def _decode_base64(self, raw: str) -> bytes:
        try:
            return base64.b64decode(raw, validate=True)
        except Exception as exc:  # noqa: BLE001
            raise UnsupportedMediaException("sourceImageBase64 is invalid base64.") from exc
