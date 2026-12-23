"""The client's own words, for the tests that hold them against what a wiki says."""
from pathlib import Path

import pytest

SOURCES = Path(__file__).parents[1] / "frontend/src"


def client_source(path: str) -> str:
    """The text of ``path`` under the client's table folder. The hosted image holds only the built client: a test that
    asks there is skipped (the keeper's run on the live build, 2026-12-22)."""
    if not SOURCES.is_dir():
        pytest.skip("the client's sources are not here, only its build")
    return (SOURCES / "table" / path).read_text(encoding="utf-8")
