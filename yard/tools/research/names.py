#!/usr/bin/env python3
"""The names a game's research or story proposes, each searched against existing works: names/searched.json.

  python3 yard/tools/research/names.py search --dir DIR [--proposed WHERE] [--again] NAME...
  python3 yard/tools/research/names.py taken  --dir DIR NAME --as TEXT
  python3 yard/tools/research/names.py table  --dir DIR
  python3 yard/tools/research/names.py lint   --dir DIR [--research]
  python3 yard/tools/research/names.py check  --dir DIR (NAME... | --items ITEMS.json) [--json]

DIR is the game's research folder (`docs/yard/<game>/research`). A name the research or the story proposes (a working
title, a place, a person) may already be a work's: the fourth game's research fixer searched its 19 by hand in five
sources (its research.md 4.5), and its story's referees found "Bob Wire" and "Gristle the Cook" by hand. So:

search  Searches each name in the five sources, one request at a time, through each one's API: English Wikipedia's
        search for the phrase, Wikidata's entities, Open Library's titles, MusicBrainz's release groups and
        recordings, and Steam's store. A result is kept when its title holds the name as whole words (case, accents
        and punctuation aside). Each name's row in names/searched.json gets, for every source, the works found or why
        the source did not answer (after its retries), the day searched and where the name was proposed (--proposed,
        a section or a file). A name already searched is not searched again unless --again; its "taken" is kept.
taken   Records the judged column for a name: what the game does with it ("as proposed", "held (<row>)", "renamed
        <new name>", "free, as <whose>", "not offered").
table   research.md's table of the proposed names, as Markdown under its caption.
lint    Every row complete: its name, each source searched or its failure named (one at least answered), the day, and a "taken". With
        --research, research.md holds the table as `table` prints it. Prints <problem>; exits 1 on any.
check   Each name given with no row, or with a row not yet taken. Names are compared as titles.py compares them (a
        leading article dropped), and the game's own words (belongs/own.txt) are never asked. With --json, one object
        {"rows", "items", "hits": [{"where", "name", "why"}]}. Exits 1 on a hit.

searched.json: {"searched": [{"name", "proposed", "read", "found": {<source>: [<work>, ...]}, "failed": {<source>:
<why>}, "taken"}]}, one row a name in the order searched. It names works by title and what they are, never by address.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

FILE = "names/searched.json"
UA = "yard-research-names/1.0 (research script)"
SOURCES = ("English Wikipedia", "Wikidata", "Open Library", "MusicBrainz", "Steam")
ARTICLES = ("the", "a", "an")
WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php"
WIKIDATA_API = "https://www.wikidata.org/w/api.php"
OPEN_LIBRARY_API = "https://openlibrary.org/search.json"
MUSICBRAINZ_API = "https://musicbrainz.org/ws/2"
STEAM_API = "https://store.steampowered.com/api/storesearch/"
LIMIT = 25


def normalise(s: str) -> str:
    """Lower-case, accents dropped, every run of characters other than letters and digits one space, a leading article dropped."""
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    words = re.sub(r"[\W_]+", " ", s.lower()).split()
    if len(words) > 1 and words[0] in ARTICLES:
        words = words[1:]
    return " ".join(words)


def holds(title: str, name: str) -> bool:
    """Whether a work's title holds the name as whole words."""
    t, n = f" {normalise(title)} ", f" {normalise(name)} "
    return n.strip() != "" and n in t


class Searcher:
    """The five sources, asked one request at a time, a pause between, with retries on a rate limit or a server error."""

    def __init__(self, pause: float = 1.0, tries: int = 4, log=sys.stderr):
        self.pause, self.tries, self.log = pause, tries, log
        self.last = 0.0

    def get(self, url: str):
        last = None
        for t in range(self.tries):
            wait = max(0.0, self.pause - (time.monotonic() - self.last))
            time.sleep(wait)
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
                with urllib.request.urlopen(req, timeout=60) as r:
                    self.last = time.monotonic()
                    return json.loads(r.read())
            except urllib.error.HTTPError as e:
                self.last = time.monotonic()
                last = f"HTTP {e.code}"
                if e.code not in (429, 500, 502, 503, 504):
                    break
                after = e.headers.get("Retry-After", "") if e.headers else ""
                time.sleep(min(60, int(after)) if after.isdigit() else self.pause * 2 ** t)
            except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as e:
                self.last = time.monotonic()
                last = f"{type(e).__name__}: {getattr(e, 'reason', e)}"
                time.sleep(self.pause * 2 ** t)
        raise LookupError(last or "no answer")

    def wikipedia(self, name: str) -> list[str]:
        q = urllib.parse.urlencode({"action": "query", "list": "search", "srsearch": f'"{name}"', "srlimit": LIMIT, "format": "json"})
        return [h["title"] for h in self.get(f"{WIKIPEDIA_API}?{q}").get("query", {}).get("search", []) if holds(h.get("title", ""), name)]

    def wikidata(self, name: str) -> list[str]:
        q = urllib.parse.urlencode({"action": "wbsearchentities", "search": name, "language": "en", "limit": LIMIT, "format": "json"})
        out = []
        for e in self.get(f"{WIKIDATA_API}?{q}").get("search", []):
            label = e.get("label", "")
            if holds(label, name):
                out.append(f"{label} ({e['description']})" if e.get("description") else label)
        return out

    def open_library(self, name: str) -> list[str]:
        q = urllib.parse.urlencode({"title": name, "limit": LIMIT, "fields": "title,first_publish_year,author_name"})
        out = []
        for d in self.get(f"{OPEN_LIBRARY_API}?{q}").get("docs", []):
            if holds(d.get("title", ""), name):
                by = ", ".join(d.get("author_name") or [])
                year = d.get("first_publish_year")
                more = ", ".join(str(x) for x in (by, year) if x)
                out.append(f"{d['title']} ({more})" if more else d["title"])
        return out

    def musicbrainz(self, name: str) -> list[str]:
        out = []
        for kind, key, field in (("release-group", "release-groups", "releasegroup"), ("recording", "recordings", "recording")):
            q = urllib.parse.urlencode({"query": f'{field}:"{name}"', "fmt": "json", "limit": LIMIT})
            for r in self.get(f"{MUSICBRAINZ_API}/{kind}?{q}").get(key, []):
                if holds(r.get("title", ""), name):
                    by = ", ".join(a.get("name", "") for a in r.get("artist-credit", []) if isinstance(a, dict))
                    out.append(f"{r['title']} ({kind.replace('-', ' ')}{', ' + by if by else ''})")
        return list(dict.fromkeys(out))

    def steam(self, name: str) -> list[str]:
        q = urllib.parse.urlencode({"term": name, "l": "english", "cc": "US"})
        return [f"{i['name']} (a video game)" for i in self.get(f"{STEAM_API}?{q}").get("items", []) if holds(i.get("name", ""), name)]

    def search(self, name: str) -> tuple[dict, dict]:
        found, failed = {}, {}
        for source, ask in zip(SOURCES, (self.wikipedia, self.wikidata, self.open_library, self.musicbrainz, self.steam)):
            try:
                found[source] = ask(name)
            except LookupError as e:
                failed[source] = str(e)
            print(f"searched {name!r} in {source}: {len(found.get(source, []))} found" if source in found else f"searched {name!r} in {source}: {failed[source]}", file=self.log)
        return found, failed


def load(folder: Path) -> dict:
    p = folder / FILE
    return json.loads(p.read_text(encoding="utf-8")) if p.is_file() else {"searched": []}


def save(folder: Path, data: dict) -> None:
    p = folder / FILE
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def own_words(folder: Path) -> set[str]:
    path = folder / "belongs" / "own.txt"
    if not path.is_file():
        return set()
    return {n for line in path.read_text(encoding="utf-8").splitlines() if line.strip() and not line.lstrip().startswith("#") and (n := normalise(line))}


def search(folder: Path, names: list[str], proposed: str, again: bool, searcher: Searcher, today: str | None = None) -> list[dict]:
    """Each name searched (or kept, when already searched and not --again) into names/searched.json; the rows written."""
    data = load(folder)
    rows = {normalise(r["name"]): r for r in data["searched"]}
    done = []
    for name in names:
        key = normalise(name)
        if not key or (key in rows and not again):
            continue
        found, failed = searcher.search(name)
        row = {"name": name, "proposed": proposed or rows.get(key, {}).get("proposed", ""), "read": today or datetime.now(timezone.utc).date().isoformat(), "found": found, "failed": failed, "taken": rows.get(key, {}).get("taken", "")}
        if key in rows:
            data["searched"][data["searched"].index(rows[key])] = row
        else:
            data["searched"].append(row)
        rows[key] = row
        done.append(row)
        save(folder, data)
    return done


def problems(data: dict) -> list[str]:
    out = []
    if not isinstance(data, dict) or not isinstance(data.get("searched"), list):
        return [f"{FILE}: holds no searched list"]
    seen = set()
    for k, r in enumerate(data["searched"], 1):
        name = r.get("name") if isinstance(r, dict) else None
        where = f"{FILE}: row {k} ({name})"
        if not isinstance(name, str) or not normalise(name):
            out.append(f"{FILE}: row {k}: a row names its name")
            continue
        if normalise(name) in seen:
            out.append(f"{where}: searched twice")
        seen.add(normalise(name))
        if not (isinstance(r.get("read"), str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}", r["read"])):
            out.append(f"{where}: no day searched, YYYY-MM-DD")
        found, failed = r.get("found") or {}, r.get("failed") or {}
        missing = [s for s in SOURCES if s not in found and s not in failed]
        if missing:
            out.append(f"{where}: not searched in {', '.join(missing)}: names.py search --again")
        elif not found:
            # Every source failed (the network down while it ran): nothing was searched (the HW check, 2026-12-13).
            out.append(f"{where}: no source answered, so nothing was searched: names.py search --again")
        if not (isinstance(r.get("taken"), str) and r["taken"].strip()):
            out.append(f"{where}: searched and not judged: names.py taken --as \"as proposed\" | \"renamed <name>\" | ...")
    return out


def what_exists(r: dict) -> str:
    works = list(dict.fromkeys(w for s in SOURCES for w in (r.get("found") or {}).get(s, [])))
    failed = [f"{s} did not answer ({why})" for s, why in (r.get("failed") or {}).items()]
    said = "; ".join(works[:8]) + (f"; and {len(works) - 8} more" if len(works) > 8 else "") if works else "nothing in the five"
    return f"{said}{'; ' + '; '.join(failed) if failed else ''}"


def table(data: dict) -> str:
    rows = data.get("searched", [])
    days = sorted({r.get("read", "") for r in rows if r.get("read")})
    when = days[0] if len(days) == 1 else (f"{days[0]} to {days[-1]}" if days else "no day yet")
    cell = lambda s: " ".join(str(s).split()).replace("|", "\\|")  # noqa: E731
    head = [
        f"Caption: each name the research or the story proposes, searched on {when} in five sources through each one's API ({', '.join(SOURCES)}), one "
        "request at a time; \"What exists\" lists the works whose title holds the name [counted: `python3 yard/tools/research/names.py search`, "
        f"{len(rows)} names; judged: the column \"Taken as\"].",
        "",
        "| Name | What exists | Taken as |",
        "|---|---|---|",
    ]
    return "\n".join(head + [f"| {cell(r['name'])} | {cell(what_exists(r))} | {cell(r.get('taken', ''))} |" for r in rows])


def check(folder: Path, items: list[dict]) -> list[dict]:
    rows = {normalise(r["name"]): r for r in load(folder).get("searched", []) if isinstance(r, dict) and isinstance(r.get("name"), str)}
    own = own_words(folder)
    hits, seen = [], set()
    for it in items:
        name = str(it.get("text", ""))
        key = normalise(name)
        if not key or key in own or (key, it.get("where")) in seen:
            continue
        seen.add((key, it.get("where")))
        r = rows.get(key)
        if r is None:
            hits.append({"where": str(it.get("where", "")), "name": name, "why": "not searched against existing works"})
        elif not (r.get("found") or {}):
            hits.append({"where": str(it.get("where", "")), "name": name, "why": "searched where no source answered: not searched against existing works"})
        elif not str(r.get("taken", "")).strip():
            hits.append({"where": str(it.get("where", "")), "name": name, "why": "searched and not judged"})
    return hits


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="names.py", description=__doc__.split("\n\n")[0])
    p.add_argument("command", choices=["search", "taken", "table", "lint", "check"])
    p.add_argument("names", nargs="*")
    p.add_argument("--dir", type=Path, required=True)
    p.add_argument("--proposed", default="", help="search: where the names were proposed (a section, a file)")
    p.add_argument("--again", action="store_true", help="search: search a name already searched again")
    p.add_argument("--as", dest="taken", help="taken: what the game does with the name")
    p.add_argument("--research", action="store_true", help="lint: research.md holds the table as printed")
    p.add_argument("--items", type=Path)
    p.add_argument("--json", action="store_true")
    a = p.parse_intermixed_args(argv)
    if a.command == "search":
        if not a.names:
            print("names.py: search takes one name or more", file=sys.stderr)
            return 2
        rows = search(a.dir, a.names, a.proposed, a.again, Searcher())
        print(json.dumps({"searched": len(rows), "file": FILE}))
        return 0
    data = load(a.dir)
    if a.command == "taken":
        if len(a.names) != 1 or not (a.taken or "").strip():
            print('names.py: taken takes one name and --as "<what the game does with it>"', file=sys.stderr)
            return 2
        row = next((r for r in data["searched"] if normalise(r["name"]) == normalise(a.names[0])), None)
        if row is None:
            print(f"names.py: {a.names[0]!r} is not searched yet: names.py search first", file=sys.stderr)
            return 2
        row["taken"] = a.taken.strip()
        save(a.dir, data)
        return 0
    if a.command == "table":
        print(table(data))
        return 0
    if a.command == "lint":
        if not (a.dir / FILE).is_file():
            print(f"{FILE}: does not exist: the research proposes a working title at least; search it with names.py search")
            return 1
        out = problems(data)
        if a.research:
            research = a.dir / "research.md"
            if not research.is_file() or table(data) not in research.read_text(encoding="utf-8"):
                out.append("research.md: does not hold the table of the proposed names as names.py table prints it")
        for x in out:
            print(x)
        return 1 if out else 0
    if a.items is not None:
        items = json.loads(a.items.read_text(encoding="utf-8"))
    elif a.names:
        items = [{"where": "the command line", "text": n} for n in a.names]
    else:
        print("names.py: check takes one name or more, or --items", file=sys.stderr)
        return 2
    hits = check(a.dir, items)
    if a.json:
        print(json.dumps({"rows": len(data.get("searched", [])), "items": len(items), "hits": hits}))
    else:
        for h in hits:
            print(f"{h['where']}: {h['name']}: {h['why']}")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
