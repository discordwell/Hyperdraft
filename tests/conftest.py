"""What every test starts with, and which game a test file belongs to.

Every test file under tests/ belongs to one domain: a game, or ``shared`` (what every game uses). The
first rule in ``RULES`` whose pattern matches the file's path, relative to tests/, decides. A hook marks each test with
its file's domain, so ``pytest -m pokemon`` selects the Pokemon tests, and ``scripts/ci_quick.sh <domain>`` runs the
files ``domain_files`` lists. A file is placed by its path; one named otherwise gets a rule here.
"""
from __future__ import annotations

import fnmatch
import os
import sys
from pathlib import Path

import pytest

TESTS = Path(__file__).resolve().parent

# A card whose code trips fails the test that met it; in a match it is skipped and told (src/engine/faults.py).
os.environ.setdefault("HYPERDRAFT_STRICT", "1")


@pytest.fixture(autouse=True)
def _a_disk_with_room(monkeypatch):
    """A match keeps its position only while the disk has room, and no test may hang on how full this machine is: two
    failed on a disk with 1.9 GB left, as if saved matches were lost (2026-12-23)."""
    if (store := sys.modules.get("src.table.store")) is not None:
        monkeypatch.setattr(store, "_free", lambda _folder: 1 << 40)


GAMES = ("mtg", "hearthstone", "pokemon", "yugioh", "cats", "clankers", "depths", "finance", "minecraft", "scp", "kindling", "draft")
DOMAINS = (*GAMES, "shared")

RULES: tuple[tuple[str, str], ...] = (
    *((pattern, game) for game in GAMES for pattern in (
        f"test_{game}*", f"{game}/**", f"ai/{game}/**", f"cards/{game}/**", f"table/test_{game}*", f"wiki/about/test_about_{game}*", f"play/test_walk_{game}.py")),
    ("test_magic_*", "mtg"),
    ("*", "shared"),
)


def domain_of(rel: str) -> str:
    """The domain of a test file, given its path relative to tests/ with forward slashes."""
    return next(domain for pattern, domain in RULES if fnmatch.fnmatchcase(rel, pattern))


def domain_files(domain: str, root: Path = TESTS) -> list[str]:
    """The test files of ``domain`` as paths from the repository root (``tests/...``), sorted."""
    rels = (path.relative_to(root).as_posix() for path in root.rglob("test_*.py"))
    return sorted(f"{root.name}/{rel}" for rel in rels if domain_of(rel) == domain)


@pytest.hookimpl(tryfirst=True)
def pytest_collection_modifyitems(items: list[pytest.Item]) -> None:
    """Mark each test with its file's domain, before -m, -k or --deselect drop any."""
    for item in items:
        if item.path.is_relative_to(TESTS):
            item.add_marker(domain_of(item.path.relative_to(TESTS).as_posix()))
