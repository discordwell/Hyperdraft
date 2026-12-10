#!/usr/bin/env python3
"""The titles of the works a game must not take: a game's titles/<list>.json, linted, and its names held to it.

  python3 yard/tools/research/titles.py lint  --dir DIR
  python3 yard/tools/research/titles.py check --dir DIR NAME...
  python3 yard/tools/research/titles.py check --dir DIR --items ITEMS.json --json

DIR is the game's research folder (`docs/yard/<game>/research`). A game whose research says what works it must not
take keeps their titles there, in titles/<list>.json, one file a list as its research stage read it:

  {"list": "<the file's name>", "from": "<where it was read: a site and a page's title, never an address>",
   "read": "<the date read, YYYY-MM-DD>",
   "titles": [{"title": "<a work's title>", "of": "<what work it is, as the source names it>"}, ...]}

A title row may carry its own "from" and "read", which stand for the file's. A game with no titles folder is not asked
(exit 0, and --json says so). A name that is one of the game's own words (belongs/own.txt, the owner's, as belongs.py
reads it) is never listed: the owner's word stands over any list.

lint   Every titles/*.json to that shape: its keys and types, its list named as its file, every title with where it
       is from and the date read, none empty. Prints <file>: <problem>; exits 1 on any.
check  Every name that equals a title. A name and a title are compared with case and accents dropped, every run of
       characters other than letters and digits one space, and a leading "the", "a" or "an" dropped: "the Doorman"
       equals "The Doorman", and "Doorman's Key" equals no title "Doorman". Prints
       <where>: <name> is the title "<title>" (<of>; <from>, read <read>)
       With --items, the names are a JSON list of {"where", "text"} (the harness's names of a game: its bible's cast
       and scene titles, its pack's names and titles, its client's); with --json the hits are one JSON object
       {"titles", "items", "hits": [{"where", "name", "title", "of", "from", "read"}]}. Exits 0 when nothing is
       listed, 1 otherwise, 2 on a bad argument or while lint lists anything.

Asked for by the third game's story stage (ask T2-entry-titles, 2026-12-10): a villain named for an entry's title
passed every names check, since the lists held strings that belong to one work and entry numbers, never titles.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from dataclasses import dataclass
from pathlib import Path

FOLDER = "titles"
ARTICLES = ("the", "a", "an")
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
ADDRESS = re.compile(r"[a-z][a-z0-9+.-]*://|www\.", re.I)


def normalise(s: str) -> str:
    """Lower-case, accents dropped, every run of characters other than letters and digits one space, a leading article dropped."""
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    words = re.sub(r"[\W_]+", " ", s.lower()).split()
    if len(words) > 1 and words[0] in ARTICLES:
        words = words[1:]
    return " ".join(words)


@dataclass(frozen=True)
class Title:
    file: str
    title: str
    of: str
    source: str
    read: str


def _text(v: object) -> bool:
    return isinstance(v, str) and v.strip() != ""


def load(folder: Path) -> tuple[list[Title], list[str]] | None:
    """Every title of titles/*.json and every problem lint lists; None when the game keeps no titles folder."""
    at = folder / FOLDER
    if not at.is_dir():
        return None
    titles: list[Title] = []
    problems: list[str] = []
    files = sorted(at.glob("*.json"))
    if not files:
        problems.append(f"{FOLDER}/: holds no list (titles/<list>.json)")
    for path in files:
        name = f"{FOLDER}/{path.name}"
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            problems.append(f"{name}: not JSON: {e}")
            continue
        if not isinstance(data, dict) or not {"list", "titles"} <= set(data) or set(data) - {"list", "from", "read", "titles"}:
            problems.append(f"{name}: the file holds list, from, read and titles, and nothing else")
            continue
        if data["list"] != path.stem:
            problems.append(f"{name}: list {data['list']!r} is not the file's name")
        source, read = data.get("from"), data.get("read")
        for k, v in (("from", source), ("read", read)):
            if v is not None and not _text(v):
                problems.append(f"{name}: {k} is not a line of text")
        if _text(source) and ADDRESS.search(source):
            problems.append(f"{name}: from names its source by an address: name the site and the page's title")
        if _text(read) and not DATE.match(read):
            problems.append(f"{name}: read {read!r} is not a date, YYYY-MM-DD")
        rows = data["titles"]
        if not isinstance(rows, list):
            problems.append(f"{name}: titles is not a list")
            continue
        for k, row in enumerate(rows, 1):
            where = f"{name}: title {k}"
            if not isinstance(row, dict) or not _text(row.get("title")):
                problems.append(f"{where}: a title is an object with a title")
                continue
            extra = set(row) - {"title", "of", "from", "read"}
            if extra:
                problems.append(f"{where}: unknown keys {', '.join(sorted(extra))}")
            r_from = row.get("from", source)
            r_read = row.get("read", read)
            if not _text(r_from):
                problems.append(f"{where} ({row['title']}): says nowhere where it is from")
            elif ADDRESS.search(r_from):
                problems.append(f"{where} ({row['title']}): from names its source by an address")
            if not (_text(r_read) and DATE.match(r_read)):
                problems.append(f"{where} ({row['title']}): has no date read, YYYY-MM-DD")
            if "of" in row and not _text(row["of"]):
                problems.append(f"{where} ({row['title']}): of is not a line of text")
            if normalise(row["title"]) == "":
                problems.append(f"{where}: the title {row['title']!r} holds no letter or digit")
                continue
            titles.append(Title(name, row["title"], str(row.get("of", "")), str(r_from), str(r_read)))
    return titles, problems


def own_words(folder: Path) -> set[str]:
    """The game's own words (belongs/own.txt's lines, comments and blank lines left out), compared as names are."""
    path = folder / "belongs" / "own.txt"
    if not path.is_file():
        return set()
    return {n for line in path.read_text(encoding="utf-8").splitlines() if line.strip() and not line.lstrip().startswith("#") and (n := normalise(line))}


def index(titles: list[Title]) -> dict[str, Title]:
    """Each title by its compared form, the first of a form kept."""
    out: dict[str, Title] = {}
    for t in titles:
        out.setdefault(normalise(t.title), t)
    return out


def said(name: str, t: Title) -> str:
    of = f"{t.of}; " if t.of else ""
    return f"{name} is the title \"{t.title}\" ({of}{t.source}, read {t.read})"


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="titles.py", description=__doc__.split("\n\n")[0])
    p.add_argument("command", choices=["lint", "check"])
    p.add_argument("names", nargs="*")
    p.add_argument("--dir", type=Path, required=True)
    p.add_argument("--items", type=Path)
    p.add_argument("--json", action="store_true")
    args = p.parse_args(argv)
    got = load(args.dir)
    if got is None:
        if args.json:
            print(json.dumps({"titles": None, "items": 0, "hits": []}))
        else:
            print(f"titles.py: {args.dir / FOLDER} does not exist: the game keeps no list of titles, so nothing is asked", file=sys.stderr)
        return 0
    titles, problems = got
    if args.command == "lint":
        for x in problems:
            print(x)
        if not problems:
            print(f"titles.py: {len(titles)} titles, no problem")
        return 1 if problems else 0
    if problems:
        print(f"titles.py: the titles do not lint ({len(problems)} problems; the first: {problems[0]}): run titles.py lint --dir {args.dir}", file=sys.stderr)
        return 2
    by = index(titles)
    own = own_words(args.dir)
    if args.items is not None:
        try:
            items = json.loads(args.items.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as e:
            print(f"titles.py: --items {args.items}: {e}", file=sys.stderr)
            return 2
    elif args.names:
        items = [{"where": "the command line", "text": n} for n in args.names]
    else:
        print("titles.py: check takes one name or more, or --items", file=sys.stderr)
        return 2
    hits = []
    for item in items:
        name = str(item.get("text", ""))
        t = by.get(normalise(name))
        if t is not None and normalise(name) not in own:
            hits.append({"where": str(item.get("where", "")), "name": name, "title": t.title, "of": t.of, "from": t.source, "read": t.read})
    if args.json:
        print(json.dumps({"titles": len(titles), "items": len(items), "hits": hits}))
    else:
        for h in hits:
            print(f"{h['where']}: {said(h['name'], Title('', h['title'], h['of'], h['from'], h['read']))}")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
