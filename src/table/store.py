"""Matches on disk, so that a restart ends no match, whatever has become of the rules in between.

``<id>.json`` is written anew after every move: the setup, the list of moves, and the position they led to
(``Match.written``). ``<id>.steps`` grows by a line for each step somebody was shown, its board as the difference from the
one before. Taken up again, a match is played from its moves; when that does not come to the very position that was
written, the rules have changed, and it goes on from the position instead; one whose position went for want of room goes on
where its moves lead as long as every card lies where it lay.

The setup and the moves stay for good, and by them a match opens under the rules it was played by. Its position and its
steps go a day after it is over, or when it was left alone for a week. While there is no room for them, only a match that
has them on the disk has them written anew, and those nobody has moved in for the longest make room (``sweep``).

A match that was looked back at has what came out in ``<id>.dearest``, for good. A match with a guest has a third small file named after the guest's code, which says which match it sits in; the code of
a guest who drafts says which draft, for all its matches. Only the server writes these files, and a name from outside
becomes a path only when it is an id or a code and nothing else."""
from __future__ import annotations

import dataclasses
import functools
import json
import logging
import os
import re
import shutil
import threading
import time
import weakref
from pathlib import Path
from typing import Any, Callable, Iterator, Optional

from src.table.game import Setup
from src.table.match import PASSING, Match, Stale, Standing, Step, mark

log = logging.getLogger(__name__)

FOLDER = Path(os.environ.get("HYPERDRAFT_TABLE_DIR", "storage/table"))
DAY_S = 24 * 3600
OVER_S = DAY_S  # so long the position of a match stays that is over,
ALONE_S = 7 * DAY_S  # and so long that of one nobody has moved in
SWEEP_S = 3600
SHORT_S = 60  # while the disk is short of room
FREE_LEAST = 2 << 30  # bytes the disk keeps free of positions: what else is on it matters more
HELD_MOST = 3 << 30  # bytes the positions may take
RUNS_MANY = 1 << 30  # bytes of drafts and roads the log is told of: none of them ever goes
SLACK = 1.25  # when positions have to go, so much more room is made than is needed
_ID = re.compile(r"[0-9a-f]{12,32}")
_CODE = re.compile(r"[0-9A-Z]{4}-[0-9A-Z]{4}")
#: How many steps of each reader are in a match's file, for the matches this process has written.
_told: "weakref.WeakKeyDictionary[Match, tuple[Path, dict[str, int]]]" = weakref.WeakKeyDictionary()
#: One for each match: a guest's move and the end of the bot's turn save the same match at once, and the later one stays.
_writing: "weakref.WeakKeyDictionary[Match, threading.Lock]" = weakref.WeakKeyDictionary()
#: Held where files take the place of others, so that ``sweep`` never puts an older match over a newer one.
_files = threading.Lock()
_held = 0  # bytes of positions and steps in the folder: counted by ``sweep``, and by every save since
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
        record = {"id": match.id, "setup": dataclasses.asdict(match.setup), "guest": guest, **written}
        with _files:
            _write(match, path, now, record)
        if guest:
            run = match.setup.options.get("run")
            sit(guest["code"], folder, **({"draft": run} if run else {"match": match.id}))
    return now


def _write(match: Match, path: Path, now: Standing, record: dict[str, Any]) -> None:
    global _held
    steps = path.with_suffix(".steps")
    had = _size(path, steps)
    try:
        whole = had > 0 or room(path.parent)  # what it has already makes way for the new
        if whole:
            _save_steps(match, steps, now)  # first, so that every step the match counts is there
            _replace(path, _text(record))
    except OSError as why:  # there is no room at all
        log.warning("match %s is written without its position: %r", match.id, why)
        whole = False
    if not whole:
        _told.pop(match, None)
        _let_go(path, record)
    _held += _size(path, steps) - had


def _text(record: dict[str, Any]) -> str:
    return json.dumps(record, separators=(",", ":"))


def _let_go(path: Path, record: dict[str, Any]) -> None:
    """Keep of a match what it can be played again from, and two marks: that it came out as it was, and that at least its cards lie
    where they lay."""
    _replace(path, _text({**{k: record[k] for k in ("id", "setup", "guest", "log", "over", "lies") if k in record}, "mark": mark(record)}))
    path.with_suffix(".steps").unlink(missing_ok=True)


def _size(path: Path, steps: Path) -> int:
    """What a match takes for its position and its steps."""
    return path.stat().st_size + steps.stat().st_size if steps.is_file() and path.is_file() else 0


def room(folder: Path) -> bool:
    """Whether a match may have its position written that has none on the disk: the setups and the moves always are."""
    return _held <= HELD_MOST and _free(folder) >= FREE_LEAST


def _free(folder: Path) -> int:
    return shutil.disk_usage(folder).free if folder.is_dir() else FREE_LEAST


def look_back(match_id: str, folder: Optional[Path] = None) -> Optional[dict[str, Any]]:
    """What came out when somebody looked back at a match that was over (``dearest.py``): empty where there was nothing to say, None where nobody has looked, or
    what they wrote down cannot be read."""
    path = _path(match_id, folder)
    beside = path and path.with_suffix(".dearest")
    try:
        told = json.loads(beside.read_text()) if beside and beside.is_file() else None
        return told if isinstance(told, dict) else None
    except (OSError, ValueError) as why:
        log.warning("%s.dearest cannot be read: %r", match_id, why)
        return None


def keep_look(match_id: str, told: Optional[dict[str, Any]], folder: Optional[Path] = None) -> None:
    """It stays for good, as the moves do: four thousand letters, and seconds of work."""
    if path := _path(match_id, folder):
        beside = path.with_suffix(".dearest")
        half = beside.with_name(beside.name + ".new")
        half.write_text(_text(told or {}))
        half.replace(beside)


def sits_at(code: str, folder: Optional[Path] = None) -> dict[str, str]:
    """Where a guest's code sits: {"match": id} or {"draft": id}, or nothing. A file the disk does not hand out now raises."""
    path = (folder or FOLDER) / f"{code}.json"
    if not _CODE.fullmatch(code) or not path.is_file():
        return {}
    try:
        at = json.loads(path.read_text())
        return {what: at[what] for what in ("match", "draft") if isinstance(at.get(what), str)}
    except (ValueError, AttributeError) as why:
        log.warning("%s cannot be read: %r", path.name, why)
        return {}


def sit(code: str, folder: Optional[Path] = None, **at: str) -> None:
    """Remember where a code sits. What was said first stays: a drafter's code opens its draft, whichever match it plays."""
    path = (folder or FOLDER) / f"{code}.json"
    if _CODE.fullmatch(code) and not sits_at(code, folder):
        path.parent.mkdir(parents=True, exist_ok=True)
        _replace(path, json.dumps(at))


def _record(match_id: str, folder: Optional[Path] = None) -> Optional[dict[str, Any]]:
    path = _path(match_id, folder)
    return json.loads(path.read_text()) if path is not None and path.is_file() else None


def _or_stale(read: Callable) -> Callable:
    """A file that is empty, cut off or no match of ours is told as a match that cannot go on. One the disk does not hand out
    now is no such thing: a draft would give its match up for good."""
    @functools.wraps(read)
    def reading(match_id: str, folder: Optional[Path] = None) -> Any:
        try:
            return read(match_id, folder)
        except (Stale, *PASSING):
            raise
        except Exception as why:
            log.warning("match %s cannot be read: %r", match_id, why)
            raise Stale(f"it cannot be read: {why!r}") from why
    return reading


def setup_in(record: dict[str, Any]) -> Setup:
    """The setup as it was: JSON has made lists of the pairs in it, one for each seat, and a compiled core takes no list."""
    pairs = lambda held: {name: tuple(value) if isinstance(value, list) else value for name, value in held.items()}
    return Setup(**{**pairs(record["setup"]), "options": pairs(record["setup"]["options"])})


@_or_stale
def setup_of(match_id: str, folder: Optional[Path] = None) -> Optional[Setup]:
    """What the match was dealt from, also when it cannot be taken up any more. Raises ``Stale`` when that cannot be read."""
    record = _record(match_id, folder)
    return None if record is None else setup_in(record)


@_or_stale
def load(match_id: str, folder: Optional[Path] = None) -> Optional[tuple[Match, Optional[dict[str, Any]]]]:
    """The match as it was left and what was kept of its guest, or None when there is none. Raises ``Stale`` when it cannot go
    on under today's rules."""
    record = _record(match_id, folder)
    if record is None:
        return None
    setup, guest, match = setup_in(record), record.get("guest"), None
    try:
        match = Match.replay(match_id, setup, record["log"] if "log" in record else record["moves"])
        if "steps" not in record and "mark" not in record:  # begun before 2026-12-22: it holds its moves and no more
            match.replayed_unseen()
            return match, guest
        if match.same(record):
            return match, guest
        why: object = "its moves lead elsewhere now"
    except PASSING:
        raise
    except Exception as broke:  # what the moves do under other rules is anybody's guess
        why = broke
    if "steps" not in record:  # it holds no position
        # Regression (2026-12-24, 11:21): the site ran the rules as plain Python where it had run them compiled, its disk was short of
        # room, and every match of seven games was refused. What was written before that day has no "lies", and is believed.
        if match is None or (match.ended is not None) != record["over"] or "lies" in record and record["lies"] not in match.lies():
            raise Stale(str(why))
        match.replayed_unseen()
        log.info("match %s (%s) was played again from its moves: %s", match_id, setup.game, why)
        return match, guest
    match = Match.stood(match_id, setup, record, _load_steps(_path(match_id, folder).with_suffix(".steps"), record["steps"]))
    log.info("match %s (%s) goes on from its position: %s", match_id, setup.game, why)
    return match, guest


# ── the steps ────────────────────────────────────────────────────────────────
def _save_steps(match: Match, path: Path, now: Standing) -> None:
    at, there = _told.pop(match, (None, {}))
    anew = at != path or not path.is_file()  # not written by this process yet, or not to its end: whatever lies there is of no use
    lines = []
    for who, steps in now.seen.items():
        have = 0 if anew else there[who]
        for before, step in zip([None, *steps] if have == 0 else steps[have - 1:], steps[have:]):
            told = {f.name: getattr(step, f.name) for f in dataclasses.fields(Step)}
            told["board"] = changes(before.board if before else {}, step.board)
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
            board = changed(steps[-1].board if steps else {}, told["board"])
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


def changes(was: Any, now: Any) -> Any:
    """What makes ``now`` of ``was``: ``[now]``, or for two dicts the changes by key, and under "" the keys that went."""
    if type(was) is not dict or type(now) is not dict:
        return [now]
    out = {str(key): changes(was.get(key), value) for key, value in now.items() if key not in was or was[key] != value}
    return {**out, "": gone} if (gone := [str(key) for key in was if key not in now]) else out


def changed(was: Any, changes: Any) -> Any:
    if type(changes) is list:
        return changes[0]
    gone = changes.get("", ())
    now = {key: value for key, value in was.items() if key not in gone}
    for key, change in changes.items():
        if key:
            now[key] = changed(was.get(key), change)
    return now


# ── what goes ────────────────────────────────────────────────────────────────
def sweep(now: Optional[float] = None, folder: Optional[Path] = None) -> int:
    """Drop the position and the steps of matches that are over or left alone, and of more where there is no room for them.
    The setup and the moves of every match stay for good, and so does every draft and every road."""
    global _held
    now, folder, dropped, held = now or time.time(), folder or FOLDER, 0, 0
    kept: list[tuple[int, int, Path]] = []  # when it was saved, what it takes, its steps
    for steps in folder.glob("*.steps"):
        if _looked_at(steps, _outlived, now):
            dropped += 1
        elif (saved := _looked_at(steps, _saved)) is not None:
            kept.append((saved, _size(steps.with_suffix(".json"), steps), steps))
            held += kept[-1][1]
    for saved, size, steps in _making_room(sorted(kept), held, _free(folder), now):
        if _looked_at(steps, _drop, saved):
            held, dropped = held - size, dropped + 1
    _held = held
    if (runs := sum(_looked_at(path, _bytes) or 0 for kind in ("runs", "roads") for path in folder.glob(f"{kind}/*.json"))) > RUNS_MANY:
        log.warning("the drafts and roads take %d MB", runs >> 20)
    return dropped


def _making_room(kept: list[tuple[int, int, Path]], held: int, free: int, now: float) -> list[tuple[int, int, Path]]:
    """Which of these have to go, the longest alone first. Where the positions are too many, as many as that takes. Where the
    disk is short of room, by whatever else, only what nobody has moved in for a day, and nothing where that is not enough:
    a deploy fills the disk for a while, and just then the matches in play need their positions."""
    if held <= HELD_MOST and free >= FREE_LEAST:
        return []
    log.warning("no room for positions: they take %d MB, and %d MB are free", held >> 20, free >> 20)
    old = [one for one in kept if now - one[0] / 1e9 > DAY_S]
    too_many = held - HELD_MOST / SLACK if held > HELD_MOST else 0
    wanting = FREE_LEAST * SLACK - free if 0 < FREE_LEAST - free <= sum(size for _, size, _ in old) else 0
    go = 0
    for n, (_, size, _) in enumerate(kept):
        if go >= max(too_many, wanting if n < len(old) else 0):
            return kept[:n]
        go += size
    return kept


def _looked_at(path: Path, look: Callable, *more: Any) -> Any:
    """One file that cannot be read keeps nobody from the others."""
    try:
        return look(path, *more)
    except Exception as why:
        log.warning("%s stays as it is: %r", path.name, why)
        return None


def _bytes(path: Path) -> int:
    return path.stat().st_size


def _saved(steps: Path) -> int:
    return steps.with_suffix(".json").stat().st_mtime_ns


def _outlived(steps: Path, now: float) -> bool:
    """Drop it if its match is over or left alone."""
    saved = _saved(steps)
    alone = now - saved / 1e9
    if alone <= OVER_S or alone <= ALONE_S and '"over":true' not in steps.with_suffix(".json").read_text():
        return False
    return _drop(steps, saved)


def _drop(steps: Path, saved: int) -> bool:
    path = steps.with_suffix(".json")
    record = json.loads(path.read_text())
    with _files:
        if _saved(steps) != saved:  # somebody has just moved in it
            return False
        if "steps" in record:
            _let_go(path, record)
        else:
            steps.unlink()
    return True


def sweep_now_and_then() -> None:
    """Once an hour, beside whatever is going on: nobody waits for it."""
    global _swept
    if time.monotonic() - _swept > (SWEEP_S if room(FOLDER) else SHORT_S):
        _swept = time.monotonic()
        threading.Thread(target=sweep, args=(None, FOLDER), name="sweep", daemon=True).start()
