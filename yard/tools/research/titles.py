#!/usr/bin/env python3
"""The titles of the works a game must not take: a game's titles/<list>.json, linted, and its names held to it.

  python3 yard/tools/research/titles.py lint  --dir DIR
  python3 yard/tools/research/titles.py check --dir DIR NAME...
  python3 yard/tools/research/titles.py check --dir DIR --items ITEMS.json --json
  python3 yard/tools/research/titles.py fill  --dir DIR --list NAME --site SITE --read YYYY-MM-DD PAGE...
  python3 yard/tools/research/titles.py fill  --dir DIR --list NAME --site SITE --read YYYY-MM-DD --of WORK --take table|items [--column N] PAGE...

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

fill   Makes titles/<NAME>.json from the pages of a list of works, as the research stage read them: each PAGE a copy
       of one page saved by the stage's own fetch (HTML, or its text), never fetched here. Every list item of a page,
       and every line of a page saved as text, that reads "<the work> - <its title>" (a hyphen, en dash or em dash
       with a space each side, the first such) is a title, its work as "of", unless it is the site's navigation (a
       work that is a page's own title or a link's slug beginning with a page's, or, of two pages or more, an item
       more than half of them list alike;
       ask T1-titles-nav, 2026-12-12). The file says where it was read (SITE
       and each page's title, its HTML title, else its file's name) and when (--read, the day the pages were saved),
       lists the titles in the pages' order with repeats left out, and is linted as lint reads it; a second run on the
       same pages writes the same file. Prints {"list", "pages", "titles", "file"}. Exits 1 when no page holds a
       title, 2 on a bad argument or a file that does not lint.

       With --of, every title is of the one work given, and the pages are a catalogue of its names (ask T1-titles-table,
       2026-12-13: a wiki's list of chapters kept as a table gave none of its 480 names): --take table reads each
       table's column N (the first by default) of its body rows; --take items reads each list item, its left side where
       it reads "<a name> - <what it is>" (ask T1-titles-name-left), else the whole item. Either way the page's
       navigation (a navbox, a table of contents, an infobox, an element named for navigation) and the sections headed
       Sources, References, Notes, See also, External links, Bibliography, Further reading and Gallery are left out,
       and so is an item whose name starts with a date or a number ("793.M41 Raid on Solemnace", "1998"), a
       footnote mark ("[1]"), a title that is a page's own title, and, of two pages or more, a title more than half
       of them list.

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


_ITEM = re.compile(r"<li\b[^>]*>(.*?)</li>", re.I | re.S)
_TITLE = re.compile(r"<title\b[^>]*>(.*?)</title>", re.I | re.S)
# A tag inside a word ("Limb<em>o</em>") joins it; any other tag is a space.
_INLINE = re.compile(r"</?(?:a|abbr|b|big|code|del|em|i|ins|s|small|span|strike|strong|sub|sup|tt|u)\b[^>]*>", re.I)
_TAG = re.compile(r"<[^>]+>")
_PAIR = re.compile(r"^(.+?)\s+[-\u2013\u2014]\s+(.+)$")


def _plain(fragment: str) -> str:
    """A fragment of HTML as its text: tags dropped, entities read, every run of white space one space."""
    import html

    return " ".join(html.unescape(_TAG.sub(" ", _INLINE.sub("", fragment))).split())


def page_titles(text: str) -> tuple[str | None, list[tuple[str, str]]]:
    """A saved page's own title (its HTML title, None for text) and each (work, title) it lists."""
    is_html = bool(re.search(r"<(html|body|li)\b", text, re.I))
    lines = [_plain(m.group(1)) for m in _ITEM.finditer(text)] if is_html else [" ".join(l.split()) for l in text.splitlines()]
    pairs = []
    for line in lines:
        m = _PAIR.match(line)
        if m is None:
            continue
        work, title = m.group(1).strip(), m.group(2).strip().strip('"\u201c\u201d').strip()
        if normalise(title) != "":
            pairs.append((work, title))
    head = _TITLE.search(text) if is_html else None
    return (_plain(head.group(1)) if head is not None else None), pairs


_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)+$")


def navigation(read: list[tuple[str, str | None, list[tuple[str, str]]]]) -> set[tuple[str, str]]:
    """The pairs of a fill that are the site's own navigation, not a list's works (ask T1-titles-nav, 2026-12-12: the
    third game's list took its series pages' hub links and each page's "Tales Edition" link as titles). Each page is
    (its file's stem, its own title, its pairs). Navigation is a pair whose work is one of the pages' own titles (its
    HTML title, or the part of it before " - <site>"), or a link's slug that starts with a page's own slug
    ("scp-series-10-tales-edition" on the page scp-series-10), or, of two pages or more, a pair listed alike on more
    than half of them: a work is listed on one page of a list, the site's links on every page."""
    def slug(t: str) -> str:
        return normalise(t).replace(" ", "-")

    owns = {normalise(t) for _, own, _ in read if own for t in (own, own.rsplit(" - ", 1)[0])}
    slugs = {x for stem, own, _ in read for x in (stem.lower(), *([slug(own.rsplit(" - ", 1)[0])] if own else []))}
    out = {(w, t) for _, _, pairs in read for w, t in pairs if normalise(w) in owns or (_SLUG.match(w.strip()) and any(w.strip().startswith(f"{x}-") or w.strip() == x for x in slugs))}
    if len(read) >= 2:
        seen: dict[tuple[str, str], int] = {}
        for _, _, pairs in read:
            for key in {(normalise(w), normalise(t)) for w, t in pairs}:
                seen[key] = seen.get(key, 0) + 1
        out |= {(w, t) for _, _, pairs in read for w, t in pairs if seen[(normalise(w), normalise(t))] * 2 > len(read)}
    return out


def fill(folder: Path, name: str, site: str, read: str, pages: list[Path]) -> dict:
    """titles/<name>.json from the saved pages, in their order, a title of a work once, the site's navigation left out;
    what was written."""
    rows: list[dict] = []
    seen: set[tuple[str, str]] = set()
    read_from: list[str] = []
    each = [page_titles(page.read_text(encoding="utf-8", errors="replace")) for page in pages]
    nav = navigation([(page.stem, own, pairs) for page, (own, pairs) in zip(pages, each)])
    for page, (own, pairs) in zip(pages, each):
        read_from.append(own or page.stem)
        for work, title in pairs:
            key = (normalise(work), normalise(title))
            if key in seen or (work, title) in nav:
                continue
            seen.add(key)
            rows.append({"title": title, "of": work})
    data = {"list": name, "from": f"{site}, the pages {', '.join(read_from)}", "read": read, "titles": rows}
    out = folder / FOLDER / f"{name}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return {"list": name, "pages": len(pages), "titles": len(rows), "file": f"{FOLDER}/{out.name}"}


_SKIP_SECTIONS = ("sources", "references", "notes", "see also", "external links", "bibliography", "further reading", "gallery")
_SKIP_MARKS = ("navbox", "toc", "infobox", "navigation", "reference", "reflist", "mw-editsection", "noprint")
_FOOTNOTE = re.compile(r"\[(?:\d+|[a-z]|citation needed|note \d+)\]", re.I)
_DATED = re.compile(r"^\s*(?:\d|c\.\s*\d)")


def catalogue(text: str, take: str, column: int = 1) -> tuple[str | None, list[str]]:
    """A saved page's own title and the names it lists as a catalogue (`fill --of`): a table's column, or its list
    items' left sides; navigation, the sources' sections and dated items left out."""
    from html.parser import HTMLParser

    class Reader(HTMLParser):
        def __init__(self) -> None:
            super().__init__(convert_charrefs=True)
            self.names: list[str] = []
            self.title: str | None = None
            self.stack: list[tuple[str, bool]] = []  # each open element, and whether it is left out
            self.skip_section = False
            self.skip_level: int | None = None  # the level of the heading whose section is left out
            self.heading: list[str] | None = None
            self.level = 0
            self.in_title = False
            self.cell: list[str] | None = None
            self.cells: list[tuple[str, list[str]]] = []
            self.item: list[str] | None = None

        def skipped(self) -> bool:
            return self.skip_section or any(s for _, s in self.stack)

        def handle_starttag(self, tag, attrs):
            if tag in ("br", "img", "hr", "meta", "link", "input", "wbr"):
                if tag == "br" and self.cell is not None:
                    self.cell.append(" ")
                return
            a = dict(attrs)
            marks = f"{a.get('class') or ''} {a.get('id') or ''} {a.get('role') or ''}".lower()
            out = tag == "nav" or tag in ("sup", "style", "script") or any(m in marks for m in _SKIP_MARKS)
            self.stack.append((tag, out))
            if tag == "title":
                self.in_title = True
            elif re.fullmatch(r"h[1-6]", tag):
                self.heading, self.level = [], int(tag[1])
            elif tag == "tr":
                self.cells = []
            elif tag in ("td", "th"):
                self.cell = []
            elif tag == "li":
                self.item = []

        def handle_endtag(self, tag):
            if tag in ("br", "img", "hr", "meta", "link", "input", "wbr"):
                return
            while self.stack:
                t, _ = self.stack[-1]
                if t == tag:
                    break
                self.stack.pop()
            skipped = self.skipped()
            if self.stack:
                self.stack.pop()
            if tag == "title":
                self.in_title = False
            elif re.fullmatch(r"h[1-6]", tag) and self.heading is not None:
                head = normalise(" ".join("".join(self.heading).split()))
                # A subsection of a section left out is left out too, until a heading of its level or above.
                if self.skip_level is None or self.level <= self.skip_level:
                    self.skip_level = self.level if head.startswith(_SKIP_SECTIONS) else None
                self.skip_section = self.skip_level is not None
                self.heading = None
            elif tag in ("td", "th") and self.cell is not None:
                self.cells.append((tag, self.cell))
                self.cell = None
            elif tag == "tr":
                body = not all(t == "th" for t, _ in self.cells)
                if take == "table" and body and len(self.cells) >= column and not skipped:
                    self.names.append("".join(self.cells[column - 1][1]))
                self.cells = []
            elif tag == "li" and self.item is not None:
                if take == "items" and not skipped:
                    self.names.append("".join(self.item))
                self.item = None

        def handle_data(self, data):
            if self.in_title:
                self.title = (self.title or "") + data
            if self.heading is not None:
                self.heading.append(data)
            if any(s for _, s in self.stack):
                return
            if self.cell is not None:
                self.cell.append(data)
            if self.item is not None:
                self.item.append(data)

    r = Reader()
    r.feed(text)
    names = []
    for raw in r.names:
        line = " ".join(_FOOTNOTE.sub("", raw).split())
        if take == "items":
            m = _PAIR.match(line)
            line = m.group(1).strip() if m else line
        line = line.strip(' "\u201c\u201d')
        if line and normalise(line) and not _DATED.match(line):
            names.append(line)
    return (" ".join(r.title.split()) if r.title else None), names


def fill_catalogue(folder: Path, name: str, site: str, read: str, of: str, take: str, column: int, pages: list[Path]) -> dict:
    """titles/<name>.json from the saved pages of one work's catalogue, each name a title of `of` (`fill --of`)."""
    each = [catalogue(page.read_text(encoding="utf-8", errors="replace"), take, column) for page in pages]
    owns = {normalise(t) for own, _ in each if own for t in (own, own.rsplit(" - ", 1)[0])}
    counts: dict[str, int] = {}
    for _, names in each:
        for n in {normalise(x) for x in names}:
            counts[n] = counts.get(n, 0) + 1
    rows, seen, read_from = [], set(), []
    for page, (own, names) in zip(pages, each):
        read_from.append(own or page.stem)
        for n in names:
            key = normalise(n)
            if key in seen or key in owns or (len(pages) >= 2 and counts[key] * 2 > len(pages)):
                continue
            seen.add(key)
            rows.append({"title": n, "of": of})
    data = {"list": name, "from": f"{site}, the pages {', '.join(read_from)}", "read": read, "titles": rows}
    out = folder / FOLDER / f"{name}.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    return {"list": name, "pages": len(pages), "titles": len(rows), "file": f"{FOLDER}/{out.name}"}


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


def fill_command(args: argparse.Namespace) -> int:
    """`fill`: the list from the saved pages the command line names, linted."""
    if not args.list or not re.fullmatch(r"[a-z0-9][a-z0-9-]*", args.list):
        print("titles.py: fill takes --list NAME, lower-case letters, digits and dashes", file=sys.stderr)
        return 2
    if not args.site or ADDRESS.search(args.site):
        print("titles.py: fill takes --site, the site's name, never an address", file=sys.stderr)
        return 2
    if not args.read or not DATE.match(args.read):
        print("titles.py: fill takes --read YYYY-MM-DD, the day the pages were saved", file=sys.stderr)
        return 2
    pages = [Path(n) for n in args.names]
    missing = [str(x) for x in pages if not x.is_file()]
    if not pages or missing:
        print(f"titles.py: fill takes the saved pages, each a file{'; not found: ' + ', '.join(missing) if missing else ''}", file=sys.stderr)
        return 2
    if args.of is None and (args.take is not None or args.column is not None):
        print("titles.py: --take and --column read a catalogue of one work: give --of WORK", file=sys.stderr)
        return 2
    if args.of is not None and (not args.of.strip() or args.take not in ("table", "items") or (args.column is not None and args.column < 1)):
        print("titles.py: fill --of WORK takes --take table or --take items, and --column N from 1", file=sys.stderr)
        return 2
    done = fill(args.dir, args.list, args.site, args.read, pages) if args.of is None else fill_catalogue(args.dir, args.list, args.site, args.read, args.of.strip(), args.take, args.column or 1, pages)
    got = load(args.dir)
    problems = [] if got is None else [x for x in got[1] if x.startswith(f"{FOLDER}/{args.list}.json")]
    print(json.dumps(done))
    if problems:
        print(f"titles.py: {done['file']} does not lint: {problems[0]}", file=sys.stderr)
        return 2
    return 0 if done["titles"] > 0 else 1


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="titles.py", description=__doc__.split("\n\n")[0])
    p.add_argument("command", choices=["lint", "check", "fill"])
    p.add_argument("names", nargs="*")
    p.add_argument("--dir", type=Path, required=True)
    p.add_argument("--items", type=Path)
    p.add_argument("--json", action="store_true")
    p.add_argument("--list", help="fill: the list's name, its file titles/<list>.json")
    p.add_argument("--site", help="fill: the site the pages were read on, by its name, never an address")
    p.add_argument("--read", help="fill: the day the pages were saved, YYYY-MM-DD")
    p.add_argument("--of", help="fill: the one work every title of a catalogue's pages is of")
    p.add_argument("--take", help="fill --of: table (a table's column) or items (each list item's name)")
    p.add_argument("--column", type=int, help="fill --of --take table: the column, from 1 (the first by default)")
    args = p.parse_intermixed_args(argv)
    if args.command == "fill":
        return fill_command(args)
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
