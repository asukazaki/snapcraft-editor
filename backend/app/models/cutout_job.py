from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, Index, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class CutoutJob(Base):
    __tablename__ = "cutout_jobs"
    __table_args__ = (
        Index("idx_cutout_jobs_session_status", "session_id", "job_status"),
        Index("idx_cutout_jobs_expires_at", "expires_at"),
    )

    cutout_job_id: Mapped[str] = mapped_column(String, primary_key=True)
    session_id: Mapped[str] = mapped_column(String, nullable=False)
    source_image_name: Mapped[str] = mapped_column(String, nullable=False)
    source_image_mime_type: Mapped[str] = mapped_column(String, nullable=False)
    job_status: Mapped[str] = mapped_column(String, nullable=False)
    input_file_path: Mapped[str] = mapped_column(String, nullable=False)
    result_file_path: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    error_code: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    error_message: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    requested_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    started_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime, nullable=False)
