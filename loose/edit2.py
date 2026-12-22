from pathlib import Path
exec(Path("/tmp/edit.py").read_text().split("sub(\"src/table/match.py\"")[0])
sub("src/table/match.py", [
("import json\nimport logging\nimport random\n", "import hashlib\nimport json\nimport logging\nimport random\n"),
('''it was played by


class Stale''', '''it was played by
PLACE = ("moves", "ids", "mover", "ended", "position", "digest")  # of what is written down, what says where a match stands


class Stale'''),
])
sub("src/table/store.py", [
('''The first stays for good. The second goes a day after the match is over.
''', '''The setup and the moves stay for good, and by them a match opens under the rules it was played by. Its position and its
steps go a day after it is over, or when it was left alone for a week, and are not written while the disk is short of room.
'''),
("import dataclasses\nimport json\n", "import dataclasses\nimport functools\nimport json\n"),
("import re\nimport threading\n", "import re\nimport shutil\nimport threading\n"),
("from typing import Any, Iterator, Optional\n", "from typing import Any, Callable, Iterator, Optional\n"),
("from src.table.match import Match, Stale, Standing, Step\n", "from src.table.match import Match, Stale, Standing, Step, mark\n"),
('''STEPS_S = 24 * 3600
SWEEP_S = 3600
''', '''OVER_S = 24 * 3600  # so long the position of a match stays that is over,
ALONE_S = 7 * 24 * 3600  # and so long that of one nobody has moved in
SWEEP_S = 3600
FREE_LEAST = 2 << 30  # bytes the disk keeps free of positions: what else is on it matters more
HELD_MOST = 3 << 30  # bytes all positions may take
'''),
('''_swept = -SWEEP_S
''', '''#: Held where files take the place of others, so that ``sweep`` never puts an older match over a newer one.
_files = threading.Lock()
_held = 0  # bytes of positions and steps in the folder: counted by ``sweep``, and by every save since
_swept = -SWEEP_S
'''),
('''        now, written = match.written()
        _save_steps(match, path.with_suffix(".steps"), now)  # first, so that every step the match counts is there
        _replace(path, json.dumps({"id": match.id, "setup": dataclasses.asdict(match.setup), "guest": guest, **written},
                                  separators=(",", ":")))
        if guest:
''', '''        now, written = match.written()
        record = {"id": match.id, "setup": dataclasses.asdict(match.setup), "guest": guest, **written}
        with _files:
            _write(match, path, now, record)
        if guest:
'''),
('''def sits_at(code: str, folder: Optional[Path] = None) -> dict[str, str]:
    """Where a guest's code sits: {"match": id} or {"draft": id}, or nothing."""
    path = (folder or FOLDER) / f"{code}.json"
    return json.loads(path.read_text()) if _CODE.fullmatch(code) and path.is_file() else {}
''', '''def _write(match: Match, path: Path, now: Standing, record: dict[str, Any]) -> None:
    global _held
    steps = path.with_suffix(".steps")
    had = _size(path, steps)
    if room(path.parent):
        _save_steps(match, steps, now)  # first, so that every step the match counts is there
        _replace(path, _text(record))
    else:
        _told.pop(match, None)
        _let_go(path, record)
    _held += _size(path, steps) - had


def _text(record: dict[str, Any]) -> str:
    return json.dumps(record, separators=(",", ":"))


def _let_go(path: Path, record: dict[str, Any]) -> None:
    """Keep of a match what it can be played again from, and a mark by which to know that it came out as it was."""
    _replace(path, _text({**{k: record[k] for k in ("id", "setup", "guest", "log", "over")}, "mark": mark(record)}))
    path.with_suffix(".steps").unlink(missing_ok=True)


def _size(path: Path, steps: Path) -> int:
    """What a match takes for its position and its steps."""
    return path.stat().st_size + steps.stat().st_size if steps.is_file() and path.is_file() else 0


def room(folder: Path) -> bool:
    """Whether positions may be written: the setups and the moves always are."""
    return _held <= HELD_MOST and shutil.disk_usage(folder).free >= FREE_LEAST


def sits_at(code: str, folder: Optional[Path] = None) -> dict[str, str]:
    """Where a guest's code sits: {"match": id} or {"draft": id}, or nothing."""
    path = (folder or FOLDER) / f"{code}.json"
    if not _CODE.fullmatch(code) or not path.is_file():
        return {}
    try:
        at = json.loads(path.read_text())
        return {what: at[what] for what in ("match", "draft") if isinstance(at[what] if what in at else None, str)}
    except (OSError, ValueError, TypeError) as why:
        log.warning("%s cannot be read: %r", path.name, why)
        return {}
'''),
('''    path = (folder or FOLDER) / f"{code}.json"
    if _CODE.fullmatch(code) and not path.is_file():
''', '''    path = (folder or FOLDER) / f"{code}.json"
    if _CODE.fullmatch(code) and not sits_at(code, folder):
'''),
('''def _setup(record: dict[str, Any]) -> Setup:''', '''def _or_stale(read: Callable) -> Callable:
    """A file that is empty, cut off or no match of ours is told as a match that cannot go on, and never breaks a request."""
    @functools.wraps(read)
    def reading(match_id: str, folder: Optional[Path] = None) -> Any:
        try:
            return read(match_id, folder)
        except Stale:
            raise
        except Exception as why:
            log.warning("match %s cannot be read: %r", match_id, why)
            raise Stale(f"it cannot be read: {why!r}") from why
    return reading


def _setup(record: dict[str, Any]) -> Setup:'''),
('''def setup_of(match_id''', '''@_or_stale
def setup_of(match_id'''),
('''    """What the match was dealt from, also when it cannot be taken up any more."""
    record = _record(match_id, folder)
    return record and _setup(record)
''', '''    """What the match was dealt from, also when it cannot be taken up any more. Raises ``Stale`` when that cannot be read."""
    record = _record(match_id, folder)
    return None if record is None else _setup(record)
'''),
('''def load(match_id''', '''@_or_stale
def load(match_id'''),
('''        if "steps" not in record:  # begun before 2026-12-22: it holds its moves and no more
''', '''        if "steps" not in record and "mark" not in record:  # begun before 2026-12-22: it holds its moves and no more
'''),
('''        if "steps" not in record:
            raise Stale(str(broke)) from broke
        why = broke
    match = Match.stood(''', '''        why = broke
    if "steps" not in record:  # it holds no position
        raise Stale(str(why))
    match = Match.stood('''),
('''    anew = at != path  # not written by this process yet, or not to its end: whatever lies there is of no use
''', '''    anew = at != path or not path.is_file()  # not written by this process yet, or not to its end: whatever lies there is of no use
'''),
])
p = Path("src/table/store.py"); s = p.read_text(); at = s.index("# ── what goes")
p.write_text(s[:at] + '''# ── what goes ────────────────────────────────────────────────────────────────
def sweep(now: Optional[float] = None, folder: Optional[Path] = None) -> int:
    """Drop the position and the steps of matches that are over or left alone. The setup and the moves of every match stay
    for good."""
    global _held
    now, folder, dropped, held = now or time.time(), folder or FOLDER, 0, 0
    for steps in folder.glob("*.steps"):
        try:
            if _dropped(steps, now):
                dropped += 1
            else:
                held += _size(steps.with_suffix(".json"), steps)
        except Exception as why:  # one file that cannot be read keeps nobody from the others
            log.warning("%s stays as it is: %r", steps.name, why)
    _held = held
    if folder.is_dir() and not room(folder):
        log.warning("no room for positions: those there are take %d MB", held >> 20)
    return dropped


def _dropped(steps: Path, now: float) -> bool:
    path = steps.with_suffix(".json")
    saved = path.stat().st_mtime_ns
    alone = now - saved / 1e9
    if alone <= OVER_S:
        return False
    record = json.loads(path.read_text())
    if not record["over"] and alone <= ALONE_S:
        return False
    with _files:
        if path.stat().st_mtime_ns != saved:  # somebody has just moved in it
            return False
        if "steps" in record:
            _let_go(path, record)
        else:
            steps.unlink()
    return True


def sweep_now_and_then() -> None:
    """Once an hour, beside whatever is going on: nobody waits for it."""
    global _swept
    if time.monotonic() - _swept > SWEEP_S:
        _swept = time.monotonic()
        threading.Thread(target=sweep, args=(None, FOLDER), name="sweep", daemon=True).start()
''')
