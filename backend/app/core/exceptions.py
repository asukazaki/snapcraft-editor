from __future__ import annotations

from typing import Dict, List, Optional


class AppException(Exception):
    def __init__(
        self,
        code: str,
        user_message: str,
        developer_message: str,
        status_code: int,
        details: Optional[List[Dict[str, str]]] = None,
    ) -> None:
        super().__init__(developer_message)
        self.code = code
        self.user_message = user_message
        self.developer_message = developer_message
        self.status_code = status_code
        self.details = details or []


class ValidationException(AppException):
    def __init__(self, developer_message: str, details: Optional[List[Dict[str, str]]] = None) -> None:
        super().__init__(
            code="VALIDATION_ERROR",
            user_message="入力内容を確認してください。",
            developer_message=developer_message,
            status_code=400,
            details=details,
        )


class UnsupportedMediaException(AppException):
    def __init__(self, developer_message: str) -> None:
        super().__init__(
            code="UNSUPPORTED_MEDIA",
            user_message="PNG または JPEG を選択してください。",
            developer_message=developer_message,
            status_code=415,
        )


class PayloadTooLargeException(AppException):
    def __init__(self, developer_message: str) -> None:
        super().__init__(
            code="PAYLOAD_TOO_LARGE",
            user_message="10MB 以下の画像を選択してください。",
            developer_message=developer_message,
            status_code=413,
        )


class ConflictException(AppException):
    def __init__(self, developer_message: str, user_message: str = "処理が競合しています。しばらく待ってから再実行してください。") -> None:
        super().__init__(
            code="CONFLICT",
            user_message=user_message,
            developer_message=developer_message,
            status_code=409,
        )


class NotFoundException(AppException):
    def __init__(self, developer_message: str, user_message: str = "対象が見つかりませんでした。") -> None:
        super().__init__(
            code="NOT_FOUND",
            user_message=user_message,
            developer_message=developer_message,
            status_code=404,
        )


class ProcessingFailedException(AppException):
    def __init__(self, developer_message: str, user_message: str = "切り抜き処理に失敗しました。再実行してください。") -> None:
        super().__init__(
            code="PROCESSING_FAILED",
            user_message=user_message,
            developer_message=developer_message,
            status_code=422,
        )
