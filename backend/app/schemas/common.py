from __future__ import annotations

from pydantic import BaseModel, Field


class ErrorDetail(BaseModel):
    field: str
    message: str


class ErrorBody(BaseModel):
    code: str
    userMessage: str
    developerMessage: str
    details: list[ErrorDetail] = Field(default_factory=list)
    traceId: str


class ErrorResponse(BaseModel):
    error: ErrorBody
