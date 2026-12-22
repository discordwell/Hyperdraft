"""Matches on disk: a setup and a list of moves, about 2 KB, so a restart ends no match and a crash can be replayed."""
from __future__ import annotations

import dataclasses
import json
import os
import re
import time
from pathlib import Path
from typing import Optional

from src.table.game import Setup
from src.table.match import Match

FOLDER = Path(os.environ.get("HYPERDRAFT_TABLE_DIR", "storage/table"))
KEEP_S = 14 * 24 * 3600
_ID = re.compile(r"[0-9a-f]{12,32}")


def _path(match_id: str, folder: Optional[Path] = None) -> Optional[Path]:
    return (folder or FOLDER) / f"{match_id}.json" if _ID.fullmatch(match_id) else None


def save(match: Match, folder: Optional[Path] = None) -> None:
    path = _path(match.id, folder)
    if path is None:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    record = {"id": match.id, "setup": dataclasses.asdict(match.setup), "moves": match.moves, "faults": match.faults,
              "over": match.ended is not None}
    beside = path.with_suffix(".new")
    beside.write_text(json.dumps(record))
    beside.replace(path)


def load(match_id: str, folder: Optional[Path] = None) -> Optional[Match]:
    """The match as it was left, or None when there is none. Raises ``Stale`` when today's rules refuse its moves."""
    path = _path(match_id, folder)
    if path is None or not path.is_file():
        return None
    record = json.loads(path.read_text())
    setup = Setup(**{**record["setup"], "decks": tuple(record["setup"]["decks"])})
    return Match.replay(match_id, setup, record["moves"])


def tidy(now: Optional[float] = None, folder: Optional[Path] = None) -> int:
    """Drop matches nobody has touched for two weeks."""
    now, dropped = now or time.time(), 0
    for path in (folder or FOLDER).glob("*.json"):
        if now - path.stat().st_mtime > KEEP_S:
            path.unlink(missing_ok=True)
            dropped += 1
    return dropped
