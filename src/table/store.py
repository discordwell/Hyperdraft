"""Matches on disk: a setup and a list of moves, about 2 KB, so a restart ends no match and a crash can be replayed.

A match with a guest has a second small file named after the guest's code, which says which match it sits in; the code of a
guest who drafts says which draft, for all its matches."""
from __future__ import annotations

import dataclasses
import json
import os
import re
import threading
from pathlib import Path
from typing import Any, Optional

from src.table.game import Setup
from src.table.match import Match, Standing

FOLDER = Path(os.environ.get("HYPERDRAFT_TABLE_DIR", "storage/table"))
_ID = re.compile(r"[0-9a-f]{12,32}")
_CODE = re.compile(r"[0-9A-Z]{4}-[0-9A-Z]{4}")
_writing = threading.Lock()


def _path(match_id: str, folder: Optional[Path] = None) -> Optional[Path]:
    return (folder or FOLDER) / f"{match_id}.json" if _ID.fullmatch(match_id) else None


def save(match: Match, folder: Optional[Path] = None, guest: Optional[dict[str, Any]] = None) -> Standing:
    """Write the match down as it stands, and say how that was."""
    path = _path(match.id, folder)
    if path is None:
        return match.now
    path.parent.mkdir(parents=True, exist_ok=True)
    with _writing:  # a guest's move and the end of the bot's turn save the same match at once: the later one stays
        now, log = match.written()
        record = {"id": match.id, "setup": dataclasses.asdict(match.setup), "log": log, "guest": guest, "faults": match.faults,
                  "over": now.ended is not None}
        beside = path.with_suffix(".new")
        beside.write_text(json.dumps(record))
        beside.replace(path)
        if guest:
            sit(guest["code"], folder, match=match.id)
    return now


def sits_at(code: str, folder: Optional[Path] = None) -> dict[str, str]:
    """Where a guest's code sits: {"match": id} or {"draft": id}, or nothing."""
    path = (folder or FOLDER) / f"{code}.json"
    return json.loads(path.read_text()) if _CODE.fullmatch(code) and path.is_file() else {}


def sit(code: str, folder: Optional[Path] = None, **at: str) -> None:
    """Remember where a code sits. What was said first stays: a drafter's code opens its draft, whichever match it plays."""
    path = (folder or FOLDER) / f"{code}.json"
    if _CODE.fullmatch(code) and not path.is_file():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(at))


def load(match_id: str, folder: Optional[Path] = None) -> Optional[tuple[Match, Optional[dict[str, Any]]]]:
    """The match as it was left and what was kept of its guest, or None when there is none. Raises ``Stale`` when
    today's rules refuse its moves."""
    path = _path(match_id, folder)
    if path is None or not path.is_file():
        return None
    record = json.loads(path.read_text())
    setup = Setup(**{**record["setup"], "decks": tuple(record["setup"]["decks"])})
    return Match.replay(match_id, setup, record["log"] if "log" in record else record["moves"]), record.get("guest")
