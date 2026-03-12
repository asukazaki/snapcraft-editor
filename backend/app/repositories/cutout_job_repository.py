from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.cutout_job import CutoutJob


class CutoutJobRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def create(self, job: CutoutJob) -> CutoutJob:
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job

    def find_by_id(self, job_id: str) -> Optional[CutoutJob]:
        return self.db.get(CutoutJob, job_id)

    def find_running_by_session(self, session_id: str) -> Optional[CutoutJob]:
        stmt = (
            select(CutoutJob)
            .where(CutoutJob.session_id == session_id)
            .where(CutoutJob.job_status.in_(("QUEUED", "RUNNING")))
            .order_by(CutoutJob.requested_at.desc())
        )
        return self.db.scalar(stmt)

    def mark_running(self, job_id: str, started_at: datetime) -> None:
        job = self.find_by_id(job_id)
        if job is None:
            return
        job.job_status = "RUNNING"
        job.started_at = started_at
        self.db.commit()

    def mark_succeeded(self, job_id: str, result_path: str, completed_at: datetime) -> None:
        job = self.find_by_id(job_id)
        if job is None:
            return
        job.job_status = "SUCCEEDED"
        job.result_file_path = result_path
        job.completed_at = completed_at
        job.error_code = None
        job.error_message = None
        self.db.commit()

    def mark_failed(self, job_id: str, error_code: str, error_message: str, completed_at: datetime) -> None:
        job = self.find_by_id(job_id)
        if job is None:
            return
        job.job_status = "FAILED"
        job.error_code = error_code
        job.error_message = error_message
        job.completed_at = completed_at
        self.db.commit()

    def delete_expired(self, now: datetime) -> list[CutoutJob]:
        stmt = select(CutoutJob).where(CutoutJob.expires_at < now)
        rows = list(self.db.scalars(stmt))
        for row in rows:
            self.db.delete(row)
        self.db.commit()
        return rows
