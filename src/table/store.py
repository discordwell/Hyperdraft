"""Matches on disk, so that a restart ends no match, whatever has become of the rules in between.

``<id>.json`` is written anew after every move: the setup, the list of moves, and the position they led to
(``Match.written``). ``<id>.steps`` grows by a line for each step somebody was shown, its board as the difference from the
one before. Taken up again, a match is played from its moves; when that does not come to the very position that was
written, the rules have changed, and it goes on from the position instead.

The first stays for good. The second goes a day after the match is over.

A match with a guest has a third small file named after the guest's code, which says which match it sits in; the code of
a guest who drafts says which draft, for all its matches. Only the server writes these files, and a name from outside
becomes a path only when it is an id or a code and nothing else."""
from __future__ import annotations

import dataclasses
import json
import logging
import os
import re
import threading
import time
import weakref
from pathlib import Path
from typing import Any, Iterator, Optional

from src.table.game import Setup
from src.table.match import Match, Stale, Standing, Step

log = logging.getLogger(__name__)

FOLDER = Path(os.environ.get("HYPERDRAFT_TABLE_DIR", "storage/table"))
STEPS_S = 24 * 3600
SWEEP_S = 3600
_ID = re.compile(r"[0-9a-f]{12,32}")
_CODE = re.compile(r"[0-9A-Z]{4}-[0-9A-Z]{4}")
#: How many steps of each reader are in a match's file, for the matches this process has written.
_told: "weakref.WeakKeyDictionary[Match, tuple[Path, dict[str, int]]]" = weakref.WeakKeyDictionary()
#: One for each match: a guest's move and the end of the bot's turn save the same match at once, and the later one stays.
_writing: "weakref.WeakKeyDictionary[Match, threading.Lock]" = weakref.WeakKeyDictionary()
_swept = -SWEEP_S


def _path(match_id: str, folder: Optional[Path] = None) -> Optional[Path]:
    return (folder or FOLDER) / f"{match_id}.json" if _ID.fullmatch(match_id) else None


def _replace(path: Path, text: str) -> None:
    beside = path.with_suffix(".new")
    beside.write_text(text)
    beside.replace(path)


def save(match: Match, folder: Optional[Path] = None, guest: Optional[dict[str, Any]] = None) -> Standing:
    """Write the match down as it stands, and say how that was."""
    path = _path(match.id, folder)
    if path is None:
        return match.now
    path.parent.mkdir(parents=True, exist_ok=True)
    with _writing.setdefault(match, threading.Lock()):
        now, written = match.written()
        _save_steps(match, path.with_suffix(".steps"), now)  # first, so that every step the match counts is there
        _replace(path, json.dumps({"id": match.id, "setup": dataclasses.asdict(match.setup), "guest": guest, **written},
                                  separators=(",", ":")))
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
        _replace(path, json.dumps(at))


def _record(match_id: str, folder: Optional[Path] = None) -> Optional[dict[str, Any]]:
    path = _path(match_id, folder)
    return json.loads(path.read_text()) if path is not None and path.is_file() else None


def _setup(record: dict[str, Any]) -> Setup:
    """The setup as it was: JSON has made lists of the pairs in it, one for each seat, and a compiled core takes no list."""
    pairs = lambda held: {name: tuple(value) if isinstance(value, list) else value for name, value in held.items()}
    return Setup(**{**pairs(record["setup"]), "options": pairs(record["setup"]["options"])})


def setup_of(match_id: str, folder: Optional[Path] = None) -> Optional[Setup]:
    """What the match was dealt from, also when it cannot be taken up any more."""
    record = _record(match_id, folder)
    return record and _setup(record)


def load(match_id: str, folder: Optional[Path] = None) -> Optional[tuple[Match, Optional[dict[str, Any]]]]:
    """The match as it was left and what was kept of its guest, or None when there is none. Raises ``Stale`` when it cannot go
    on under today's rules."""
    record = _record(match_id, folder)
    if record is None:
        return None
    setup, guest = _setup(record), record.get("guest")
    try:
        match = Match.replay(match_id, setup, record["log"] if "log" in record else record["moves"])
        if "steps" not in record:  # begun before 2026-12-22: it holds its moves and no more
            match.replayed_unseen()
            return match, guest
        if match.same(record):
            return match, guest
        why: object = "its moves lead elsewhere now"
    except Exception as broke:  # what the moves do under other rules is anybody's guess
        if "steps" not in record:
            raise Stale(str(broke)) from broke
        why = broke
    match = Match.stood(match_id, setup, record, _load_steps(_path(match_id, folder).with_suffix(".steps"), record["steps"]))
    log.info("match %s (%s) goes on from its position: %s", match_id, setup.game, why)
    return match, guest


# ── the steps ────────────────────────────────────────────────────────────────
def _save_steps(match: Match, path: Path, now: Standing) -> None:
    at, there = _told.pop(match, (None, {}))
    anew = at != path  # not written by this process yet, or not to its end: whatever lies there is of no use
    lines = []
    for who, steps in now.seen.items():
        have = 0 if anew else there[who]
        for before, step in zip([None, *steps] if have == 0 else steps[have - 1:], steps[have:]):
            told = {f.name: getattr(step, f.name) for f in dataclasses.fields(Step)}
            told["board"] = _changes(before.board if before else {}, step.board)
            lines.append(json.dumps([who, told], separators=(",", ":")) + "\n")
    if anew:
        _replace(path, "".join(lines))
    elif lines:
        with path.open("a") as file:
            file.write("".join(lines))
    _told[match] = path, {who: len(steps) for who, steps in now.seen.items()}


def _load_steps(path: Path, count: dict[str, int]) -> dict[str, list[Step]]:
    """The first ``count`` steps of each reader. More may be there: of a move that was never written down whole."""
    seen: dict[str, list[Step]] = {who: [] for who in count}
    for who, told in _lines(path):
        steps = seen[who]
        if len(steps) < count[who]:
            board = _changed(steps[-1].board if steps else {}, told["board"])
            steps.append(Step(**{**told, "board": board, "targets": tuple(told["targets"])}))
    if any(len(seen[who]) != n for who, n in count.items()):
        raise Stale("the steps that were shown are not there")
    return seen


def _lines(path: Path) -> Iterator[list]:
    if path.is_file():
        with path.open() as file:
            for line in file:
                if not line.endswith("\n"):  # the server ended in the middle of it
                    return
                yield json.loads(line)


def _changes(was: Any, now: Any) -> Any:
    """What makes ``now`` of ``was``: ``[now]``, or for two dicts the changes by key, and under "" the keys that went."""
    if type(was) is not dict or type(now) is not dict:
        return [now]
    out = {str(key): _changes(was.get(key), value) for key, value in now.items() if key not in was or was[key] != value}
    return {**out, "": gone} if (gone := [str(key) for key in was if key not in now]) else out


def _changed(was: Any, changes: Any) -> Any:
    if type(changes) is list:
        return changes[0]
    gone = changes.get("", ())
    now = {key: value for key, value in was.items() if key not in gone}
    for key, change in changes.items():
        if key:
            now[key] = _changed(was.get(key), change)
    return now


# ── what goes ────────────────────────────────────────────────────────────────
def sweep(now: Optional[float] = None, folder: Optional[Path] = None) -> int:
    """Drop the steps of matches that have been over for a day: they only say what was on the screen. The setup and the moves of
    every match stay for good."""
    now, dropped = now or time.time(), 0
    for steps in (folder or FOLDER).glob("*.steps"):
        if now - steps.stat().st_mtime > STEPS_S and (record := _record(steps.stem, folder)) and record["over"]:
            steps.unlink(missing_ok=True)
            dropped += 1
    return dropped


def sweep_now_and_then() -> None:
    global _swept
    if time.monotonic() - _swept > SWEEP_S:
        _swept = time.monotonic()
        sweep()
