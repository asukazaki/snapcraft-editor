from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class CutoutJobCreateRequest(BaseModel):
    sessionId: str = Field(min_length=1)
    sourceImageName: str = Field(min_length=1)
    sourceImageMimeType: str
    sourceImageBase64: str = Field(min_length=1)
    processingMode: str


class ResultImageRefDto(BaseModel):
    mimeType: str
    downloadUrl: str


class CutoutJobResponse(BaseModel):
    cutoutJobId: str
    jobStatus: str
    resultImageRef: Optional[ResultImageRefDto] = None
    errorCode: Optional[str] = None
    errorMessage: Optional[str] = None
