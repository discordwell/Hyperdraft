"""What tags.py and refs.py both read in delve's research folder: blocks, reference tables, the merged list, citations.

The folder holds research.md, which merges the reader files, and the reader files themselves. A citation names a
reader by its short name ("genre R32") or, inside a reader file, cites that file's own table ("R32"). Only R<n> and
A<n> ids are resolved: R<n> against a reader's References table, A<n> against research.md's "[added An]" entries.
Section marks, finding numbers and what-binds.md's letter codes are not ids.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from functools import cache
from pathlib import Path

READERS = {
    "genre": "genre.md",
    "deck": "deckbuilders.md",
    "craft": "craft-build-dig.md",
    "siege": "siege-and-space.md",
    "look": "look.md",
    "story": "story-sources.md",
    "binds": "what-binds.md",
    "engine": "engine-costs.md",
    "check": "check.md",
}
# The readers whose rows research.md's list merges. check.md is round 0's independent check: its rows reach the
# list only as the sources of the reading done after it, which research.md cites as "added".
MERGED = [r for r in READERS if r != "check"]
ADDED = "added"
RESEARCH = "research.md"
# A file that cites another file's table by bare id: parity.md cites genre.md's references.
CITES_BY_DEFAULT = {"parity.md": "genre"}

# A tag word ends at "]", ":", ",", ";" or a space: "[read-only mode]" is not a tag.
TAG = re.compile(r"\[(?:read|counted|inferred|judged)(?=[\]:,;\s])")
_TAG_START = re.compile(r"(?:read|counted|inferred|judged)(?=[:,;\s]|$)")
_CODE = re.compile(r"`[^`]*`")
_BARE_IDS = re.compile(r"[RA]\d+(?:\s*(?:,|and|to)\s*[RA]?\d+)*")
_READER_WORD = "|".join(sorted([*READERS, ADDED, "deckbuilders"], key=len, reverse=True))
_TOKEN = re.compile(
    rf"(?P<reader>\b(?:{_READER_WORD})\b)"
    r"|(?P<range>\b(?P<rk>[RA])(?P<ra>\d+)\s+to\s+(?P=rk)?(?P<rb>\d+)\b)"
    r"|(?P<id>\b(?P<ik>[RA])(?P<in>\d+)\b)"
)
_SEGMENT_START = re.compile(r"\s*(?:(?:read|counted|inferred|judged)\b[\s:,]*)?")
_ID_NEXT = re.compile(r"(?:\.md)?\s+[RA]\d")
_BRACKET = re.compile(r"\[([^\[\]]*)\]")
_HEADING = re.compile(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$")
_BULLET = re.compile(r"^(\s*)(?:[-*+]|\d+[.)])\s+")
_RULE = re.compile(r"^\s{0,3}([-*_])(?:\s*\1){2,}\s*$")
_TABLE_SEP = re.compile(r"^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$")
_FENCE = re.compile(r"^\s{0,3}(```|~~~)")
_SECTION_CAPTION = re.compile(r"caption for every (table|list) in this section", re.I)
_HEADLINE = re.compile(r"^\*\*(?:(?!\*\*).)+\*\*[.:]?$", re.S)


# ---------------------------------------------------------------------------------------------------- blocks


@dataclass
class Block:
    kind: str  # "bullet", "paragraph", "row" or "headline"
    line: int  # its first line, counted from 1
    text: str  # its lines as written, joined by newlines
    indent: int
    group: int  # the list or table it is part of; -1 for a paragraph or headline on its own
    after_break: bool  # a heading, rule, fence or skipped section stands between it and the block before
    path: tuple[str, ...] = ()  # the headings it sits under
    tagged: bool = False

    @property
    def prose(self) -> str:
        """Its text with each code span blanked, newlines kept, so offsets still count lines: a tag quoted in code
        (`[read`) is not a tag."""
        return _CODE.sub(lambda m: re.sub(r"[^\n]", " ", m.group()), self.text)

    @property
    def own_tag(self) -> bool:
        return bool(TAG.search(self.prose))

    def first(self, n: int = 80) -> str:
        return " ".join(self.text.split())[:n]


def blocks(lines: list[str], in_scope) -> list[Block]:
    """Split a file into blocks. `in_scope(heading_path)` says whether the lines under a heading are read.

    A block is a bullet, a paragraph, a table row or a bold headline. A table's header row is not a block.
    Fenced code, headings and rules are never blocks.
    """
    out: list[Block] = []
    cur: Block | None = None
    groups = 0
    fence: str | None = None
    headings: list[str] = []
    broken = True  # a break since the last block
    blank = True  # a blank line since the last line of `cur`
    ordered: set[int] = set()  # the indents of the current list's ordered items

    def close() -> None:
        nonlocal cur
        if cur is not None:
            if cur.kind == "paragraph" and cur.group < 0 and _HEADLINE.match(" ".join(cur.text.split())):
                cur.kind = "headline"
            out.append(cur)
            cur = None

    def start(kind: str, n: int, text: str, indent: int, group: int) -> Block:
        nonlocal broken
        b = Block(kind, n, text, indent, group, broken, tuple(headings))
        broken = False
        return b

    for n, raw in enumerate(lines, 1):
        line = raw.rstrip("\n")
        if fence:
            if line.strip().startswith(fence):
                fence = None
            continue
        m = _FENCE.match(line)
        if m:
            close()
            fence, broken = m.group(1), True
            continue
        h = _HEADING.match(line)
        if h:
            close()
            level = len(h.group(1))
            headings = headings[: level - 1] + [""] * max(0, level - 1 - len(headings)) + [h.group(2)]
            broken = True
            continue
        if not in_scope(headings):
            close()
            broken = True
            continue
        stripped = line.strip()
        if not stripped:
            blank = True
            continue
        if stripped.startswith("<!--") and stripped.endswith("-->"):
            continue
        if _RULE.match(line):
            close()
            broken = True
            continue
        if stripped.startswith("|"):
            close()
            prev = out[-1] if out else None
            after_row = prev is not None and prev.kind == "row" and prev.line == n - 1
            if _TABLE_SEP.match(stripped):
                if after_row:
                    broken = out.pop().after_break  # the header row
                continue
            cur = start("row", n, stripped, 0, prev.group if after_row else groups)
            groups += 0 if after_row else 1
            close()
            blank = False
            continue
        b = _BULLET.match(line)
        num = re.match(r"\s*(\d+)[.)]", line)
        # A wrapped line that starts "113) " is text: an ordered item other than "1." breaks open text only where
        # it continues an ordered list at its own indent.
        wrapped = b and num and int(num.group(1)) != 1 and cur is not None and not blank and len(b.group(1)) not in ordered
        if b and not wrapped:
            close()
            prev = out[-1] if out else None
            indent = len(b.group(1))
            in_list = prev is not None and prev.group >= 0 and prev.kind in ("bullet", "paragraph") and not broken
            if not in_list:
                ordered = set()
            if num:
                ordered.add(indent)
            cur = start("bullet", n, line, indent, prev.group if in_list else groups)
            groups += 0 if in_list else 1
            blank = False
            continue
        if cur is not None and not blank:
            cur.text += "\n" + line
            continue
        close()
        prev = out[-1] if out else None
        indent = len(line) - len(line.lstrip())
        in_list = (
            indent >= 2 and prev is not None and prev.group >= 0 and prev.kind in ("bullet", "paragraph") and not broken
        )
        cur = start("paragraph", n, line, indent, prev.group if in_list else -1)
        blank = False
    close()
    _cover(out)
    return out


def _cover(bs: list[Block]) -> None:
    """Mark each block tagged: its own tag, a caption's, or (a headline) the tags of the blocks it heads.

    A caption is a paragraph that carries a tag and introduces the list or table right below it: every bullet or
    row of that list or table takes its tag. A paragraph that opens with a tag bracket, its code spans blanked first,
    and sits right below a table or list ("[counted: one row per spirit]") is that table's or list's caption instead. A caption that opens "Caption for
    every table in this section" gives its tag to every table row of its section, subsections included; "Caption for
    every list in this section" to every bullet, and every paragraph inside a list. A bold headline takes its
    bullets' tags: it is tagged when a block of the list or table right below it is, or the paragraph right below it.
    """
    for b in bs:
        b.tagged = b.own_tag
    trailing = {
        i
        for i, b in enumerate(bs[1:], 1)
        if b.kind == "paragraph" and b.group < 0 and TAG.match(b.prose.lstrip()) and not b.after_break and bs[i - 1].group >= 0
    }
    for i in trailing:
        above = bs[i - 1].group
        for c in reversed(bs[:i]):
            if c.group != above:
                break
            c.tagged = True
    for i, b in enumerate(bs[:-1]):
        if not (b.kind == "paragraph" and b.group < 0 and b.tagged) or i in trailing:
            continue
        nxt = bs[i + 1]
        section = _SECTION_CAPTION.match(b.text)
        if section:
            rows = section.group(1).lower() == "table"
            for c in bs[i + 1 :]:
                if c.path[: len(b.path)] != b.path:
                    break
                c.tagged = c.tagged or (c.group >= 0 and (c.kind == "row") == rows)
        elif not nxt.after_break and nxt.group >= 0:
            for c in bs[i + 1 :]:
                if c.group != nxt.group:
                    break
                c.tagged = True
    for i, b in enumerate(bs[:-1]):
        nxt = bs[i + 1]
        if b.kind != "headline" or nxt.after_break:
            continue
        under = [nxt] if nxt.group < 0 else [c for c in bs[i + 1 :] if c.group == nxt.group]
        b.tagged = b.tagged or any(c.tagged for c in under)


def scope_research(headings: list[str]) -> bool:
    """research.md: sections 1 to 8 only."""
    return len(headings) >= 2 and bool(re.match(r"[1-8]\.\s", headings[1]))


def scope_reader(headings: list[str]) -> bool:
    """A reader file: everything but its References and "Belongs to one game" sections."""
    h2 = headings[1].lower() if len(headings) >= 2 else ""
    return not (h2.startswith("references") or h2.startswith("belongs to one game"))


# ---------------------------------------------------------------------------------------------------- tables


def cells(line: str) -> list[str]:
    s = line.strip()
    s = s[1:] if s.startswith("|") else s
    s = s[:-1] if s.endswith("|") and not s.endswith("\\|") else s
    out, cur, tick, i = [], [], False, 0
    while i < len(s):
        c = s[i]
        if c == "\\" and s[i + 1 : i + 2] == "|":
            cur.append("|")
            i += 2
            continue
        if c == "`":
            tick = not tick
        if c == "|" and not tick:
            out.append("".join(cur).strip())
            cur = []
        else:
            cur.append(c)
        i += 1
    out.append("".join(cur).strip())
    return out


@dataclass(frozen=True)
class Row:
    """A row of a table under a file's "## References" heading whose header names an id ("#" or "Id") or a "Code"."""

    reader: str
    line: int
    names: tuple[str, ...]  # what a citation may call it: its code first if it has one, then "R<n>" for a bare n
    title: str
    where: str
    used_for: str

    @property
    def name(self) -> str:
        return self.names[0]


def reference_rows(reader: str, lines: list[str]) -> list[Row]:
    i = next((k for k, l in enumerate(lines) if re.match(r"^##\s+References\b", l)), None)
    if i is None:
        return []
    # Every table of the section: siege-and-space.md keeps its repository rows (I1 to I3) in a second one.
    rows: list[Row] = []
    cols: dict[str, int] | None = None
    for k in range(i + 1, len(lines)):
        l = lines[k]
        if re.match(r"^##\s", l):
            break
        if not l.strip().startswith("|"):
            cols = None
            continue
        cs = cells(l)
        if cols is None:
            names = [c.lower() for c in cs]
            cols = {h: names.index(h) for h in ("#", "id", "code", "title", "where", "used for") if h in names}
            continue
        if _TABLE_SEP.match(l.strip()):
            continue

        def get(h: str) -> str:
            j = cols.get(h)
            return cs[j] if j is not None and j < len(cs) else ""

        ident, code = (get("#") or get("id")).strip("`"), get("code")
        names = tuple(dict.fromkeys(n for n in (code, f"R{ident}" if ident.isdigit() else ident) if n))
        if names:
            rows.append(Row(reader, k + 1, names, get("title"), get("where"), get("used for")))
    return rows


def normalise(where: str) -> str:
    """One address for rows that name one source: a repository path as written inside its backticks; otherwise the
    address with its scheme, a leading "www.", a trailing "/" or "." (an entry's sentence ends in one) and a
    trailing parenthesised note (after a space) dropped."""
    s = where.strip()
    tick = re.match(r"`([^`]+)`", s)
    if tick:
        return tick.group(1).strip().rstrip("/")
    while True:
        t = re.sub(r"\s+\([^()]*\)\s*$", "", s)  # a note follows a space: "Noita_(video_game)" is the address
        if t == s:
            break
        s = t
    s = re.sub(r"^[a-z][a-z0-9+.-]*://", "", s, flags=re.I)
    s = re.sub(r"^www\.", "", s, flags=re.I)
    return s.rstrip("/.")


def is_repository(where: str) -> bool:
    s = where.strip()
    return s.startswith("`") or bool(re.match(r"(?:docs|yard|yard-trunk|art-runs|scripts|src)/", s))


# ---------------------------------------------------------------------------------------------------- the merged list


@dataclass(frozen=True)
class Entry:
    """A numbered entry of research.md's References list, with the reader rows its closing bracket names."""

    number: int
    line: int
    text: str
    names: tuple[tuple[str, str], ...]  # (reader, id); reader is a READERS key or "added"

    @property
    def address(self) -> str:
        """Its address as written: the last ". "-separated part before "Used for:"."""
        head = re.sub(r"^\d+\.\s+", "", self.text).split(" Used for:")[0].strip().rstrip(".")
        return head.rsplit(". ", 1)[-1]


def parse_entries(lines: list[str]) -> list[Entry]:
    i = next((k for k, l in enumerate(lines) if re.match(r"^##\s+References\b", l)), None)
    if i is None:
        return []
    found: list[list] = []
    open_entry = False
    for k in range(i + 1, len(lines)):
        l = lines[k].rstrip("\n")
        if re.match(r"^##\s", l):
            break
        m = re.match(r"^(\d+)\.\s+\S", l)
        if m:
            found.append([int(m.group(1)), k + 1, l])
            open_entry = True
        elif open_entry and l.strip() and not l.startswith("**"):
            found[-1][2] += " " + l.strip()
        else:
            open_entry = False
    out = []
    for number, line, text in found:
        m = re.search(r"\[([^\[\]]*)\]\s*$", text)
        out.append(Entry(number, line, text, tuple(_bracket_items(m.group(1))) if m else ()))
    return out


def _bracket_items(s: str):
    reader = None
    for item in s.split(","):
        m = re.match(r"^\s*(?:([a-z]+)\s+)?(\S+)(?:\s+to\s+(\S+))?\s*$", item)
        if not m:
            yield (reader or "?", item.strip())
            continue
        reader = m.group(1) or reader
        a, b = m.group(2), m.group(3)
        ra, rb = re.match(r"^([A-Z]+)(\d+)$", a), re.match(r"^([A-Z]+)?(\d+)$", b or "")
        if b and ra and rb and (rb.group(1) or ra.group(1)) == ra.group(1):
            for n in range(int(ra.group(2)), int(rb.group(2)) + 1):
                yield (reader or "?", f"{ra.group(1)}{n}")
        else:
            yield (reader or "?", a)


# ---------------------------------------------------------------------------------------------------- citations


@dataclass(frozen=True)
class Citation:
    line: int
    reader: str | None  # None: an id with no reader named and no table of the file's own to fall back on
    id: str

    @property
    def label(self) -> str:
        return f"{self.reader} {self.id}" if self.reader else self.id


def _reader_of(word: str) -> str:
    return "deck" if word == "deckbuilders" else word


def citations(block: Block, default: str | None) -> list[Citation]:
    """The R<n> and A<n> ids a block's tag brackets (and bare id brackets such as "[R13]") cite.

    The reader starts as `default` in each bracket and changes where a reader's name opens a segment or comes just
    before an id; it carries across ";", so "[read: deck R2; R5]" cites deck R5. An A<n> is an id only where the
    reader is "added".
    """
    out = []
    text = block.prose
    for br in _BRACKET.finditer(text):
        body = br.group(1)
        flat = " ".join(body.split())
        if not (_TAG_START.match(flat) or _BARE_IDS.fullmatch(flat)):
            continue
        reader = default
        for t in _TOKEN.finditer(body):
            at = block.line + text[: br.start(1) + t.start()].count("\n")
            if t.group("reader"):
                # A reader's name opens a segment ("[read: deck R2; craft R5]") or is followed by an id ("from L75,
                # deck R16"); elsewhere it is a word ("every story quoted in R19").
                seg = body[: t.start()].rsplit(";", 1)[-1]
                if _SEGMENT_START.fullmatch(seg) or _ID_NEXT.match(body, t.end()):
                    reader = _reader_of(t.group("reader"))
                continue
            if t.group("range"):
                kind, a, b = t.group("rk"), int(t.group("ra")), int(t.group("rb"))
            else:
                kind, a = t.group("ik"), int(t.group("in"))
                b = a
            if kind == "A" and reader != ADDED:
                continue
            for n in range(a, b + 1):
                out.append(Citation(at, reader, f"{kind}{n}"))
    return out


class Folder:
    """The research folder's reader tables and research.md's added ids, read once each."""

    def __init__(self, root: Path):
        self.root = root

    @cache
    def lines(self, name: str) -> list[str] | None:
        p = self.root / name
        return p.read_text(encoding="utf-8").splitlines() if p.exists() else None

    @cache
    def rows(self, reader: str) -> list[Row]:
        lines = self.lines(READERS[reader])
        return reference_rows(reader, lines) if lines is not None else []

    @cache
    def entries(self) -> list[Entry]:
        lines = self.lines(RESEARCH)
        return parse_entries(lines) if lines is not None else []

    @cache
    def ids(self, reader: str) -> frozenset[str]:
        if reader == ADDED:
            return frozenset(i for e in self.entries() for r, i in e.names if r == ADDED)
        if reader in READERS:
            return frozenset(n for row in self.rows(reader) for n in row.names)
        return frozenset()

    def resolves(self, c: Citation, own: frozenset[str] | None = None) -> bool:
        if c.reader is None:
            return False
        if c.reader == "self":
            return own is not None and c.id in own
        return c.id in self.ids(c.reader)
