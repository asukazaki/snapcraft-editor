from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import create_app


def test_get_app_config_returns_expected_flags() -> None:
    client = TestClient(create_app())
    response = client.get("/api/app-config")

    assert response.status_code == 200
    payload = response.json()
    assert payload["features"]["serverCutout"] is True
    assert payload["maxUploadSizeBytes"] == 10 * 1024 * 1024
