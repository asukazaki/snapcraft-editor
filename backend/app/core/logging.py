from __future__ import annotations

import json
import logging
import sys


def configure_logging() -> None:
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(logging.Formatter("%(message)s"))
    root = logging.getLogger()
    root.handlers.clear()
    root.setLevel(logging.INFO)
    root.addHandler(handler)


def log_json(**kwargs: object) -> None:
    logging.getLogger(__name__).info(json.dumps(kwargs, ensure_ascii=False))
