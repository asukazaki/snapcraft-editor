from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.session import get_db_session
from app.schemas.cutout_job import CutoutJobCreateRequest, CutoutJobResponse
from app.services.cutout_service import CutoutService

router = APIRouter(prefix="/api", tags=["cutout-jobs"])


@router.post("/cutout-jobs", response_model=CutoutJobResponse, status_code=202)
def create_cutout_job(
    payload: CutoutJobCreateRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db_session),
) -> CutoutJobResponse:
    return CutoutService(db).create_job(payload, background_tasks)


@router.get("/cutout-jobs/{job_id}", response_model=CutoutJobResponse)
def get_cutout_job(job_id: str, db: Session = Depends(get_db_session)) -> CutoutJobResponse:
    return CutoutService(db).get_job(job_id)


@router.get("/cutout-jobs/{job_id}/result")
def get_cutout_result(job_id: str, db: Session = Depends(get_db_session)) -> FileResponse:
    result_path = CutoutService(db).get_result_path(job_id)
    return FileResponse(result_path, media_type="image/png", filename=f"{job_id}.png")
