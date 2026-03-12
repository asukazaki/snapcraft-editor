from __future__ import annotations

import uuid
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.error_handlers import register_error_handlers
from app.api.routes.app_config import router as app_config_router
from app.api.routes.cutout_jobs import router as cutout_jobs_router
from app.api.routes.export_presets import router as export_presets_router
from app.core.config import settings
from app.core.logging import configure_logging, log_json
from app.db.base import Base
from app.db.session import SessionLocal, engine
from app.services.bootstrap_service import seed_export_presets


def create_app() -> FastAPI:
    configure_logging()
    app = FastAPI(title=settings.app_name)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
        allow_credentials=False,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.middleware("http")
    async def attach_trace_id(request: Request, call_next):
        request.state.trace_id = uuid.uuid4().hex[:8]
        response = await call_next(request)
        response.headers["X-Trace-Id"] = request.state.trace_id
        log_json(
            traceId=request.state.trace_id,
            path=request.url.path,
            method=request.method,
            statusCode=response.status_code,
        )
        return response

    register_error_handlers(app)
    app.include_router(app_config_router)
    app.include_router(export_presets_router)
    app.include_router(cutout_jobs_router)

    _mount_frontend(app)

    @app.on_event("startup")
    def startup() -> None:
        Base.metadata.create_all(bind=engine)
        settings.temp_dir.mkdir(parents=True, exist_ok=True)
        with SessionLocal() as db:
            seed_export_presets(db)

    return app


def _mount_frontend(app: FastAPI) -> None:
    dist_dir = settings.frontend_dist_dir
    if Path(dist_dir).exists():
        app.mount("/", StaticFiles(directory=dist_dir, html=True), name="frontend")


app = create_app()
