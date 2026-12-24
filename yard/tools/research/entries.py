#!/usr/bin/env python3
"""A game's entries rule, run on text: every entry a text names that the game's entries file lacks or marks other
than usable.

  python3 yard/tools/research/entries.py check --dir DIR FILE...
  python3 yard/tools/research/entries.py check --dir DIR --items ITEMS.json --json

DIR is the game's research folder (`docs/yard/<game>/research`). A game that takes text or pictures under a
share-alike licence keeps its entries file there, `entries/entries.json`: {"entries": [{"id", "use", "why", ...}]},
each entry's `use` "usable", "unsettled" or "not used", decided by the game's own rule and its own tools. The harness
names no licence, no site and no entry: this reads the game's file and nothing else. A game with no entries file is
not asked (exit 0, and --json says so).

An entry is named in text by its number. An entry whose `id`, or `page` (its name at its source), has the form
PREFIX-NUMBER or PREFIX-NUMBER-SUFFIX ("XQ-049", "xq-173-j") makes every PREFIX-<digits> in a text a name of an
entry, so an entry the file lacks is found too; the number is read as a number ("XQ-49", "XQ-049" and "xq-0049" are
one entry), and joined to the prefix by any hyphen or dash or by a space ("XQ 49" and "XQ–49" are XQ-49 too).
Entries known by no such form are not searched.

Prints   <file>:<line>: <the name as written>: not in the entries file
         <file>:<line>: <the name as written>: <use>: <why>
With --items, the text is a JSON list of {"where", "text"} (the harness's words of a game: its bible, pack, wiki and
client); with --json the hits are one JSON object {"entries", "items", "hits": [{"where", "name", "id", "use",
"why"}]}. Exits 0 when nothing is listed, 1 otherwise, 2 on a bad argument or an entries file that does not read.

Promoted from the third game's entries tool (ask T1-entries-check, 2026-12-10), whose `check` it runs for any game;
that game's fetch, build and licence rule stay its own.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

ENTRIES = Path("entries") / "entries.json"
NUMBERED = re.compile(r"^([A-Za-z][A-Za-z0-9]*)-(\d+)(?:-([A-Za-z]+))?$")


@dataclass(frozen=True)
class Entry:
    id: str
    use: str
    why: str


Key = tuple[str, int, str]


def key(prefix: str, number: str, suffix: str | None) -> Key:
    return (prefix.upper(), int(number), (suffix or "").upper())


class Entries:
    """The entries file, read once: its numbered entries by key, and the pattern that finds a name in text."""

    def __init__(self, path: Path):
        data = json.loads(path.read_text(encoding="utf-8"))
        raw = data.get("entries") if isinstance(data, dict) else None
        if not isinstance(raw, list):
            raise ValueError(f"{path}: holds no list of entries")
        self.count = len(raw)
        self.by_key: dict[Key, Entry] = {}
        prefixes: set[str] = set()
        for e in raw:
            if not (isinstance(e, dict) and isinstance(e.get("id"), str) and isinstance(e.get("use"), str)):
                raise ValueError(f"{path}: an entry lacks its id or its use: {json.dumps(e)[:120]}")
            # Known by its id and by its page (its name at its source), whichever has the numbered form: an entry whose
            # page was replaced keeps its number in its page while its id is the replacement's title.
            for name in (e["id"], e.get("page")):
                m = NUMBERED.match(name.strip()) if isinstance(name, str) else None
                if m is not None:
                    prefixes.add(m.group(1).upper())
                    self.by_key.setdefault(key(m.group(1), m.group(2), m.group(3)), Entry(e["id"], e["use"], str(e.get("why", ""))))
        names = "|".join(re.escape(p) for p in sorted(prefixes, key=len, reverse=True))
        # The prefix and the number may be joined by any hyphen or dash, or a space ("XQ 173" and "XQ–173" are XQ-173:
        # the HL check, 2026-12-10). A suffix follows a hyphen only, so a dash before a word is not read as one.
        self.pattern = re.compile(rf"(?<![A-Za-z0-9])({names})(?:[-\u2010-\u2015\u2212]|\s+)(\d+)(?:[-\u2010\u2011]([A-Za-z]+))?(?![A-Za-z0-9])", re.I) if names else None

    def named(self, text: str) -> list[tuple[int, str, Entry | None]]:
        """(offset, the name as written, its entry or None) for every name in the text."""
        if self.pattern is None:
            return []
        return [(m.start(), m.group(0), self.by_key.get(key(m.group(1), m.group(2), m.group(3)))) for m in self.pattern.finditer(text)]


def verdict(name: str, e: Entry | None) -> str | None:
    """What is listed for one name, or None when its entry is usable."""
    if e is None:
        return f"{name}: not in the entries file"
    return None if e.use == "usable" else f"{name}: {e.use}: {e.why}"


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="entries.py", description=__doc__.split("\n\n")[0])
    p.add_argument("command", choices=["check"])
    p.add_argument("files", nargs="*", type=Path)
    p.add_argument("--dir", type=Path, required=True)
    p.add_argument("--items", type=Path)
    p.add_argument("--json", action="store_true")
    args = p.parse_intermixed_args(argv)
    path = args.dir / ENTRIES
    if not path.is_file():
        if args.json:
            print(json.dumps({"entries": None, "items": 0, "hits": []}))
        else:
            print(f"entries.py: {path} does not exist: the game keeps no entries file, so nothing is asked", file=sys.stderr)
        return 0
    try:
        entries = Entries(path)
    except (OSError, ValueError, json.JSONDecodeError) as e:
        print(f"entries.py: {e}", file=sys.stderr)
        return 2
    if args.items is not None:
        try:
            items = json.loads(args.items.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as e:
            print(f"entries.py: --items {args.items}: {e}", file=sys.stderr)
            return 2
        hits = []
        for item in items:
            for _, name, e in entries.named(str(item.get("text", ""))):
                if verdict(name, e) is not None:
                    hits.append({"where": str(item.get("where", "")), "name": name, "id": e.id if e else None, "use": e.use if e else None, "why": e.why if e else ""})
        if args.json:
            print(json.dumps({"entries": entries.count, "items": len(items), "hits": hits}))
        else:
            for h in hits:
                print(f"{h['where']}: {verdict(h['name'], Entry(h['id'], h['use'], h['why']) if h['id'] else None)}")
        return 1 if hits else 0
    if not args.files:
        print("entries.py: check takes one file or more, or --items", file=sys.stderr)
        return 2
    listed = 0
    for f in args.files:
        if not f.is_file():
            print(f"entries.py: no such file: {f}", file=sys.stderr)
            return 2
        for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
            for _, name, e in entries.named(line):
                said = verdict(name, e)
                if said is not None:
                    print(f"{f}:{n}: {said}")
                    listed += 1
    return 1 if listed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
