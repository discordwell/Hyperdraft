#!/usr/bin/env python3
"""The list of what belongs to one work: a game's belongs/<unit>.json, linted, tabled and checked against text.

  python3 yard/tools/research/belongs.py lint  --dir DIR
  python3 yard/tools/research/belongs.py table --dir DIR
  python3 yard/tools/research/belongs.py check --dir DIR FILE... [--section HEADING]
  python3 yard/tools/research/belongs.py check --dir DIR --items ITEMS.json --json

DIR is the game's research folder (`docs/yard/<game>/research`), which holds belongs/.

lint   Every belongs/*.json to the research's shape: its keys and types, its unit named as its file, each row's id
       "<unit>-<n>" and unique across the files, each kind one of the list's, each "why" tagged. Each match string is
       lower-case, trimmed, held by one row only (compared as `check` reads it), and never one of the game's own
       words; a mechanic row has none. A work (a row's name) is held under one owner string only. The game's own words are belongs/own.txt's lines, if the game has that file
       (one word or phrase a line; a line starting "#" is a comment, for the dated note that says whose word it is).
       Prints <file>: <row id>: <problem>; exits 1 on any.
table  research.md's "Belongs to one work" table, as Markdown: rows grouped by owner, then by kind.
check  Every match string found in the files, outside References and "Belongs to one work" sections (or inside
       the sections headed HEADING only, as `--section "4.4"` reads section 4.4). Text and match strings are
       lower-cased, accents dropped, and every run of characters other than letters and digits turned into one
       space; a match is whole words, and may run across a wrapped line. Prints
       <file>:<line>: <row id> <name> (<owner>); use instead: <the row's instead>
       and exits 1 on a hit. With --items, the text is a JSON list of {"where", "text"} (the harness's words of a
       game: its bible, pack, wiki and client), each read as one run of text; with --json the hits are one JSON list
       of {"where", "id", "name", "owner", "instead"}.

       Two rules of the research contract are lint's too, and listed apart, after the shape: each owner is in one of
       shape B's forms (OWNER_FORMS: "a video game (<title>)", "a film (<title>, <year>)", "a song (<title>,
       <performer>)", ...; ask T1-lint-owner), and no one-word match string is a word of the dictionary
       ($YARD_DICT, else /usr/share/dict/words), its plural, past or -ing form included, unless the row's "common"
       says why that word is kept as its work's (ask T1-lint-common-word: "train" on a train game's list hits the
       game's own words).

table and check refuse (exit 2) while lint lists a problem of the shape; the two rules do not stop them, since a list a
later stage reads is not made wrong by an owner's wording (a game past its research keeps its list readable).

Promoted from the third game's research tools (ask T1-tools, 2026-12-10). The hero's own word, which that game's
lint refused by a constant, is now the game's data in belongs/own.txt: the harness names no game.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import unicodedata
from dataclasses import dataclass
from pathlib import Path

from readers import TAG

OWN = "own.txt"
KINDS = ("name", "person", "character", "creature", "place", "brand", "logo", "look", "texture", "interface", "sound", "phrase", "mechanic")
KEYS = {"id": str, "name": str, "kind": str, "owner": str, "match": list, "look": str, "instead": str, "why": str, "common": str}
OPTIONAL = {"look", "common"}
# Shape B's owner forms, each with what its parentheses hold: a title or a name, or a title and a second field.
OWNER_FORMS = {
    "a video game": ("title",), "a board game": ("title",), "a television series": ("title",), "a film": ("title", "year"),
    "a song": ("title", "performer"), "a book": ("title", "author"), "a short story": ("title", "author"),
    "a comic": ("title", "publisher"), "a company": ("company",), "a person": ("name",), "an organisation": ("name",),
    "a site": ("name",), "this yard's game": ("title",),
}
DICTIONARY = "/usr/share/dict/words"
_HEADING = re.compile(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$")
_FENCE = re.compile(r"^\s{0,3}(```|~~~)")
_SKIPPED = ("references", "belongs to one")


def normalise(s: str) -> str:
    """Lower-case, accents dropped, every run of characters other than letters and digits one space."""
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    return " ".join(re.sub(r"[\W_]+", " ", s.lower()).split())


@dataclass(frozen=True)
class Row:
    file: str
    id: str
    name: str
    kind: str
    owner: str
    match: tuple[str, ...]
    look: str
    instead: str
    why: str


def owner_problem(owner: str) -> str | None:
    """Why an owner is off shape B's forms, or None. Its parentheses may hold parentheses of their own."""
    m = re.fullmatch(r"(.+?) \((.+)\)", owner.strip())
    form = OWNER_FORMS.get(m.group(1)) if m else None
    if m is None or form is None:
        return f"owner {owner!r} is in none of shape B's forms ({'; '.join(f'{k} ({', '.join(v)})' for k, v in OWNER_FORMS.items())})"
    inner = m.group(2)
    depth = 0
    for c in inner:
        depth += {"(": 1, ")": -1}.get(c, 0)
        if depth < 0:
            return f"owner {owner!r}: its parentheses do not pair"
    if depth != 0:
        return f"owner {owner!r}: its parentheses do not pair"
    if len(form) == 2:
        parts = inner.rsplit(", ", 1)
        if len(parts) < 2 or not parts[0].strip() or not parts[1].strip():
            return f"owner {owner!r}: {m.group(1)} takes ({form[0]}, {form[1]})"
        if form[1] == "year" and not re.fullmatch(r"\d{4}", parts[1].strip()):
            return f"owner {owner!r}: a film's second field is its year"
    return None


_words_cache: dict[str, frozenset[str] | None] = {}


def dictionary() -> frozenset[str] | None:
    """The dictionary's common words (its lower-case entries), or None where there is none."""
    path = os.environ.get("YARD_DICT") or DICTIONARY
    if path not in _words_cache:
        try:
            _words_cache[path] = frozenset(w.strip() for w in Path(path).read_text(encoding="utf-8", errors="replace").splitlines() if w.strip() and w.strip().islower())
        except OSError:
            _words_cache[path] = None
    return _words_cache[path]


def forms(word: str) -> set[str]:
    """A word and the words it may be a plural, past or -ing form of."""
    out = {word}
    for end, base in (("ies", "y"), ("es", ""), ("s", ""), ("ed", ""), ("ed", "e"), ("d", ""), ("ing", ""), ("ing", "e"), ("men", "man"), ("'s", "")):
        if word.endswith(end) and len(word) > len(end) + 2:
            out.add(word[: -len(end)] + base)
    return out


def rules(rows: list[Row], items: dict[str, dict]) -> list[str]:
    """The research contract's two rules lint lists apart from the shape: owners in shape B's forms, and no one-word
    match string a common word unless the row says why it is kept."""
    out = []
    words = dictionary()
    if words is None:
        out.append(f"belongs: no dictionary at ${'{'}YARD_DICT{'}'} or {DICTIONARY}, so no match string was read for a common word")
    for r in rows:
        if (why := owner_problem(r.owner)) is not None:
            out.append(f"{r.file}: {r.id}: {why}")
        if words is None or str(items.get(r.id, {}).get("common", "")).strip():
            continue
        for s in r.match:
            n = normalise(s)
            if " " not in n and n.isalpha() and (hit := sorted(forms(n) & words, key=lambda w: (w != n, w))):
                out.append(f"{r.file}: {r.id}: match {s!r} is a common word alone ({hit[0]}, the dictionary's): match the work's phrase, or say in the row's common why this word is the work's")
    return out


def own_words(folder: Path) -> set[str]:
    """The game's own words, read as `check` reads text: belongs/own.txt's lines, comments and blank lines left out."""
    path = folder / "belongs" / OWN
    if not path.is_file():
        return set()
    lines = path.read_text(encoding="utf-8").splitlines()
    return {n for line in lines if line.strip() and not line.lstrip().startswith("#") and (n := normalise(line))}


def load(folder: Path, raw: dict[str, dict] | None = None) -> tuple[list[Row], list[str]]:
    """Every row of belongs/*.json, and every problem of its shape lint lists; `raw` gathers each row as written."""
    files = sorted((folder / "belongs").glob("*.json"))
    own = own_words(folder)
    rows: list[Row] = []
    problems: list[str] = []
    for path in files:
        name = f"belongs/{path.name}"
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            problems.append(f"{name}: not JSON: {e}")
            continue
        if not isinstance(data, dict) or set(data) != {"unit", "written", "rows"}:
            problems.append(f"{name}: the file holds unit, written and rows, and nothing else")
            continue
        unit, written, items = data["unit"], data["written"], data["rows"]
        if unit != path.stem:
            problems.append(f"{name}: unit {unit!r} is not the file's name")
        if not (isinstance(written, str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?", written)):
            problems.append(f"{name}: written {written!r} is not an ISO date")
        if not isinstance(items, list):
            problems.append(f"{name}: rows is not a list")
            continue
        for k, item in enumerate(items):
            label = item.get("id") if isinstance(item, dict) and isinstance(item.get("id"), str) else f"row {k + 1}"
            where = f"{name}: {label}"
            row_problems = _shape(item, str(unit), own)
            problems += [f"{where}: {p}" for p in row_problems]
            if not row_problems:
                if raw is not None:
                    raw[item["id"]] = item
                rows.append(Row(name, item["id"], item["name"], item["kind"], item["owner"], tuple(item["match"]),
                                item.get("look", ""), item["instead"], item["why"]))
    problems += _across(rows)
    return rows, problems


def _shape(item, unit: str, own: set[str]) -> list[str]:
    if not isinstance(item, dict):
        return ["a row is an object"]
    out = [f"lacks {k}" for k in KEYS if k not in item and k not in OPTIONAL]
    out += [f"has an unknown key {k}" for k in item if k not in KEYS]
    out += [f"{k} is not a {t.__name__}" for k, t in KEYS.items() if k in item and not isinstance(item[k], t)]
    if out:
        return out
    if not re.fullmatch(rf"{re.escape(unit)}-\d+", item["id"]):
        out.append(f"id is not {unit}-<n>")
    if item["kind"] not in KINDS:
        out.append(f"kind {item['kind']!r} is not one of shape B's")
    out += [f"{k} is empty" for k in ("name", "owner", "why") if not item[k].strip()]
    if "common" in item and not item["common"].strip():
        out.append("common is empty: say why a common word is the work's, or leave the key out")
    if item["why"].strip() and not TAG.search(item["why"]):
        out.append("why carries no tag")
    if item["kind"] == "mechanic" and item["match"]:
        out.append("a mechanic row has no match strings")
    seen = set()
    for s in item["match"]:
        if not isinstance(s, str):
            out.append(f"match {s!r} is not a string")
            continue
        n = normalise(s)
        if s != s.strip() or s != s.lower():
            out.append(f"match {s!r} is not lower-case and trimmed")
        if not n:
            out.append(f"match {s!r} holds no letter or digit")
        elif n in own:
            out.append(f"match {s!r} is the game's own word ({OWN})")
        elif n in seen:
            out.append(f"match {s!r} is listed twice")
        seen.add(n)
    return out


def _across(rows: list[Row]) -> list[str]:
    out = []
    ids: dict[str, str] = {}
    for r in rows:
        if r.id in ids:
            out.append(f"{r.file}: {r.id}: the id is also in {ids[r.id]}")
        ids.setdefault(r.id, r.file)
    owners: dict[str, dict[str, list[str]]] = {}
    for r in rows:
        for s in r.match:
            owners.setdefault(normalise(s), {}).setdefault(" ".join(r.owner.lower().split()), []).append(r.id)
    for s, held in owners.items():
        if len(held) > 1:
            named = "; ".join(f"{owner} ({', '.join(by)})" for owner, by in held.items())
            out.append(f"belongs: match {s!r} is held by {len(held)} owners: {named}")
        else:
            # One owner's match string in two rows (ask T1-belongs-owner, 2026-12-12): a string another row holds is
            # not added again.
            by = next(iter(held.values()))
            if len(by) > 1:
                out.append(f"belongs: match {s!r} is held by {len(by)} rows of one owner: {', '.join(by)}")
    # One work under two owner strings (the same ask): a work keeps its owner string exactly, so a copy of a row with
    # " Inc." added to its owner is the same thing listed twice. Two owners of one name whose strings read alike, the one
    # the other with words added, are one; a company and a game that share a name are two.
    works: dict[str, dict[str, list[str]]] = {}
    for r in rows:
        works.setdefault(normalise(r.name), {}).setdefault(r.owner, []).append(r.id)
    for name, held in works.items():
        owners = sorted(held, key=lambda o: len(normalise(o)))
        for i, a in enumerate(owners):
            for b in owners[i + 1 :]:
                na, nb = normalise(a), normalise(b)
                if nb == na or nb.startswith(f"{na} "):
                    out.append(f"belongs: the work {name!r} is held under two owner strings: {a!r} ({', '.join(held[a])}) and {b!r} ({', '.join(held[b])})")
    return out


# ---------------------------------------------------------------------------------------------------- table


def _cell(s: str) -> str:
    return " ".join(s.split()).replace("|", "\\|")


def table(rows: list[Row]) -> str:
    def number(r: Row) -> int:
        return int(r.id.rsplit("-", 1)[1])

    ordered = sorted(rows, key=lambda r: (" ".join(r.owner.lower().split()), KINDS.index(r.kind), r.id.rsplit("-", 1)[0], number(r)))
    out = ["| Owner | Kind | Name | Checked by | Instead | Why | Id |", "|---|---|---|---|---|---|---|"]
    for r in ordered:
        if r.match:
            by = ", ".join(f"`{s}`" for s in r.match)
        elif r.kind == "mechanic":
            by = "a copy check"
        else:
            by = f"eye: {r.look}" if r.look else "eye"
        cols = (r.owner, r.kind, r.name, by, r.instead or "nothing", r.why, r.id)
        out.append("| " + " | ".join(_cell(c) for c in cols) + " |")
    return "\n".join(out)


# ---------------------------------------------------------------------------------------------------- check


def _heads(heading: str, section: str) -> bool:
    """The heading starts with `section` as whole words: "4.4" heads "4.4 Names" and "4.4: names", not "4.41"."""
    h, s = heading.lower(), section.lower().strip()
    return h.startswith(s) and not h[len(s) : len(s) + 1].isalnum()


def sections(lines: list[str], section: str | None) -> list[bool]:
    """Whether each line is read: outside References and "Belongs to one work" sections, and, with `section`,
    inside a section whose heading starts with it."""
    read = []
    skipped_at: int | None = None  # the level of the skipped section the line is in
    wanted_at: int | None = None  # the level of the wanted section the line is in
    fence = None
    for line in lines:
        h = None if fence else _HEADING.match(line)
        f = _FENCE.match(line)
        if f and not fence:
            fence = f.group(1)
        elif fence and line.strip().startswith(fence):
            fence = None
        if h:
            level, text = len(h.group(1)), h.group(2).strip()
            if skipped_at is not None and level <= skipped_at:
                skipped_at = None
            if wanted_at is not None and level <= wanted_at:
                wanted_at = None
            if skipped_at is None and text.lower().startswith(_SKIPPED):
                skipped_at = level
            if section is not None and wanted_at is None and _heads(text, section):
                wanted_at = level
        read.append(skipped_at is None and (section is None or wanted_at is not None))
    return read


def hits(lines: list[str], rows: list[Row], section: str | None) -> list[tuple[int, Row]]:
    """(line, row) for every match string found. Lines run together until a blank line, a heading or a line not
    read, so a name wrapped over two lines is found on its first."""
    read = sections(lines, section)
    runs: list[list[tuple[int, str]]] = []
    run: list[tuple[int, str]] = []
    for n, (line, ok) in enumerate(zip(lines, read), 1):
        if not ok or not line.strip() or _HEADING.match(line):
            if run:
                runs.append(run)
            run = []
            if ok and line.strip():
                runs.append([(n, normalise(line))])
            continue
        run.append((n, normalise(line)))
    if run:
        runs.append(run)
    wanted = [(f" {normalise(s)} ", r) for r in rows for s in r.match]
    found: set[tuple[int, str]] = set()
    out = []
    for run in runs:
        text, starts = " ", []
        for n, words in run:
            starts.append((len(text), n))
            text += words + " "
        for needle, r in wanted:
            k = text.find(needle)
            while k >= 0:
                line = max(n for start, n in starts if start <= k + 1)
                if (line, r.id) not in found:
                    found.add((line, r.id))
                    out.append((line, r))
                k = text.find(needle, k + 1)
    return sorted(out, key=lambda h: (h[0], h[1].id))


def instead_of(r: Row) -> str:
    return r.instead.strip() or "nothing listed: the game's own name"


def item_hits(items: list[dict], rows: list[Row]) -> list[dict]:
    """Every match string found in each item's text, read as one run of text (a name wrapped over lines is found)."""
    wanted = [(f" {normalise(s)} ", r) for r in rows for s in r.match]
    out = []
    for item in items:
        text = f" {normalise(str(item.get('text', '')))} "
        seen: set[str] = set()
        for needle, r in wanted:
            if r.id not in seen and needle in text:
                seen.add(r.id)
                out.append({"where": str(item.get("where", "")), "id": r.id, "name": r.name, "owner": r.owner, "instead": instead_of(r)})
    return out


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="belongs.py", description=__doc__.split("\n\n")[0])
    p.add_argument("command", choices=["lint", "table", "check"])
    p.add_argument("files", nargs="*", type=Path)
    p.add_argument("--dir", type=Path, required=True)
    p.add_argument("--section")
    p.add_argument("--items", type=Path)
    p.add_argument("--json", action="store_true")
    args = p.parse_intermixed_args(argv)
    if not (args.dir / "belongs").is_dir():
        print(f"belongs.py: no belongs folder in {args.dir}", file=sys.stderr)
        return 2
    raw: dict[str, dict] = {}
    rows, problems = load(args.dir, raw)
    if args.command == "lint":
        for line in problems + rules(rows, raw):
            print(line)
        print(f"belongs.py: {len(list((args.dir / 'belongs').glob('*.json')))} files, {len(rows)} rows read", file=sys.stderr)
        return 1 if problems or rules(rows, raw) else 0
    if problems:
        print(f"belongs.py: lint lists {len(problems)} problems; run belongs.py lint first", file=sys.stderr)
        for line in problems[:5]:
            print(f"  {line}", file=sys.stderr)
        return 2
    if args.command == "table":
        print(table(rows))
        return 0
    if args.items is not None:
        try:
            items = json.loads(args.items.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as e:
            print(f"belongs.py: --items {args.items}: {e}", file=sys.stderr)
            return 2
        found = item_hits(items, rows)
        if args.json:
            print(json.dumps({"rows": len(rows), "items": len(items), "hits": found}))
        else:
            for h in found:
                print(f"{h['where']}: {h['id']} {h['name']} ({h['owner']}); use instead: {h['instead']}")
        return 1 if found else 0
    if not args.files:
        print("belongs.py: check takes one file or more, or --items", file=sys.stderr)
        return 2
    listed = 0
    for path in args.files:
        if not path.is_file():
            print(f"belongs.py: no such file: {path}", file=sys.stderr)
            return 2
        lines = path.read_text(encoding="utf-8").splitlines()
        if args.section is not None and not any(sections(lines, args.section)):
            print(f"belongs.py: {path} has no section headed {args.section!r}", file=sys.stderr)
            return 2
        for line, r in hits(lines, rows, args.section):
            print(f"{path}:{line}: {r.id} {r.name} ({r.owner}); use instead: {instead_of(r)}")
            listed += 1
    return 1 if listed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
