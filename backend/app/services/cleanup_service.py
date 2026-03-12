from __future__ import annotations

from datetime import datetime

from sqlalchemy.orm import Session

from app.repositories.cutout_job_repository import CutoutJobRepository
from app.services.file_storage_service import FileStorageService


class CleanupService:
    def __init__(self, db: Session, storage_service: FileStorageService) -> None:
        self.repository = CutoutJobRepository(db)
        self.storage_service = storage_service

    def cleanup_expired_jobs(self) -> None:
        jobs = self.repository.delete_expired(datetime.utcnow())
        for job in jobs:
            self.storage_service.delete_file_if_exists(job.input_file_path)
            self.storage_service.delete_file_if_exists(job.result_file_path)
