"""What tags.py reads in a research folder: blocks, References tables, citations and addresses.

The folder holds research.md, which joins the reader files, and the reader files themselves. A citation names a
reader by its short name ("genre R32"), names a file by its repository path ("docs/yard/delve/research/deckbuilders.md
R3"), or names neither and cites the citing file's own References table ("R32"). Only R<n> ids are resolved, against
the first table under the cited file's "## References" heading. Section marks, finding numbers and the ledger's row
codes are not ids.

Copied from delve's research tools (docs/yard/delve/research/tools/readers.py) with its block rules unchanged. One
rule is beast's own, by its map: a block that holds a tag ends with one (untagged_tail).
"""
from __future__ import annotations

import re
import subprocess
from dataclasses import dataclass, field
from functools import cache
from pathlib import Path


@dataclass(frozen=True)
class Map:
    """One game's research folder: its readers and its rules."""

    readers: dict[str, str]  # a reader's short name, as citations write it, and its file in the folder
    sections: int  # research.md is read in its sections 1 to this
    addresses: bool  # list every address: beast's sources are named, never addressed (the architect's rule 4)
    cites_by_default: dict[str, str] = field(default_factory=dict)  # a file whose bare ids cite another reader
    # list a sentence after a block's last tag: the block's tag covers the claims before it, not one after (the T1
    # verifier's finding 4, 2026-12-10: six claims sat after their block's last tag, where a block rule cannot see them)
    tails: bool = False


MAPS = {
    "beast": Map(
        {
            "genre": "genre.md",
            "look": "look.md",
            "licence": "licence.md",
            "format": "format.md",
            "comedy": "comedy.md",
            "capture": "capture.md",
            "engine": "engine-costs.md",
            "binds": "what-binds.md",
        },
        sections=9,
        addresses=True,
        tails=True,
    ),
    # delve's folder, read by its own rules: its References tables hold addresses, research.md has sections 1 to 8,
    # and parity.md cites genre.md's table.
    "delve": Map(
        {
            "genre": "genre.md",
            "deck": "deckbuilders.md",
            "craft": "craft-build-dig.md",
            "siege": "siege-and-space.md",
            "look": "look.md",
            "story": "story-sources.md",
            "binds": "what-binds.md",
            "engine": "engine-costs.md",
            "check": "check.md",
        },
        sections=8,
        addresses=False,
        cites_by_default={"parity.md": "genre"},
    ),
}
RESEARCH = "research.md"

# A tag word ends at "]", ":", ",", ";" or a space: "[read-only mode]" is not a tag.
TAG = re.compile(r"\[(?:read|counted|inferred|judged)(?=[\]:,;\s])")
_TAG_START = re.compile(r"(?:read|counted|inferred|judged)(?=[:,;\s]|$)")
_CODE = re.compile(r"`[^`]*`")
_PATH = r"(?:[\w.-]+/)*[\w-][\w.-]*\.md"
_CODE_PATH = re.compile(rf"\s*{_PATH}\s*")
_BARE_IDS = re.compile(r"R\d+(?:\s*(?:,|and|to)\s*R?\d+)*")
_SEGMENT_START = re.compile(r"\s*(?:(?:read|counted|inferred|judged)\b[\s:,]*)?")
_ID_NEXT = re.compile(r"\s+R\d")
_BRACKET = re.compile(r"\[([^\[\]]*)\]")
_HEADING = re.compile(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$")
_BULLET = re.compile(r"^(\s*)(?:[-*+]|\d+[.)])\s+")
_RULE = re.compile(r"^\s{0,3}([-*_])(?:\s*\1){2,}\s*$")
_TABLE_SEP = re.compile(r"^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$")
_FENCE = re.compile(r"^\s{0,3}(```|~~~)")
_SECTION_CAPTION = re.compile(r"caption for every (table|list) in this section", re.I)
_HEADLINE = re.compile(r"^\*\*(?:(?!\*\*).)+\*\*[.:]?$", re.S)

# An address: anything holding "://", anything starting "www.", or a dotted name ending in a common top-level domain.
# The list leaves out domains that are also file extensions here (.md, .py, .sh, .ts) or common code names (.info).
_TLD = r"(?:com|org|net|edu|gov|io|co|uk|gg|tv|wiki|de|fr|jp|ru|eu|au|ca)"
_ADDRESS = re.compile(
    r"[^\s|`'\"<>()\[\]]*://[^\s|`'\"<>()\[\]]*"
    r"|\bwww\.[^\s|`'\"<>()\[\]]*"
    rf"|(?<![\w.-])(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+{_TLD}(?![\w-])(?:/[^\s|`'\"<>()\[\]]*)?",
    re.I,
)


def addresses(line: str) -> list[str]:
    """Every address in one line, as written, with trailing punctuation dropped."""
    return [m.group().rstrip(".,;:") for m in _ADDRESS.finditer(line)]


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
    def cited(self) -> str:
        """Its prose, but a code span that holds only a file's path keeps the path, so a citation may quote it."""

        def blank(m: re.Match) -> str:
            inner = m.group()[1:-1]
            return f" {inner} " if _CODE_PATH.fullmatch(inner) else re.sub(r"[^\n]", " ", m.group())

        return _CODE.sub(blank, self.text)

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


_TAIL_LEAD = re.compile(r"[\s.;:,)\]*_'\"’”]*")
# A sentence's end: a stop and the marks that may close around it. It ends a sentence only where a space follows.
_STOP = re.compile(r"[.!?][)\]*_'\"’”]*")
# A stop that ends an abbreviation, not a sentence ("e.g. the wiki", "p. 206").
_ABBREVIATION = re.compile(r"\b(?:e\.g|i\.e|cf|vs|p|pp|no|nos|vol|fig|ch|ca|approx|mr|mrs|ms|dr|st|jr|sr)$", re.I)


def untagged_tail(b: Block) -> tuple[int, str] | None:
    """(its line, its text) when a sentence follows the block's own last tag: the tag covers what comes before it, so
    a claim after it has none. A sentence starts right after the tag when a capital or a digit opens what follows
    ("[read R1] The ...", "[judged]: **It** ..."), or after any later stop and a space, however it opens: lower-case,
    a code span, a link, a bracket or a quote, and after a clause that runs on ("[read R1], which runs on. The ...").
    A clause that runs on to the block's end ("[read R1], and ...") is the tagged sentence's. Rows, whose tags sit in
    their cells, and headlines are not read."""
    if b.kind in ("row", "headline"):
        return None
    prose, text = b.prose, b.text
    last = None
    for last in TAG.finditer(prose):
        pass
    if last is None:
        return None
    depth, end = 0, len(prose)
    for i in range(last.start(), len(prose)):
        depth += {"[": 1, "]": -1}.get(prose[i], 0)
        if depth == 0:
            end = i + 1
            break
    starts = []
    lead = _TAIL_LEAD.match(prose, end).end()
    if re.match(r"[A-Z0-9]", prose[lead:]):
        while lead > end and prose[lead - 1] in "*_'\"“‘":  # the marks that open the sentence are its own
            lead -= 1
        starts.append(lead)
    # Stops are found in the prose, so a stop inside a code span ("`tags.py`") ends nothing; what follows is read in
    # the text, so a sentence that opens with a code span is still a sentence.
    stops = (
        s.end()
        for s in _STOP.finditer(prose, end)
        if text[s.end() : s.end() + 1].isspace() and text[s.end() :].strip() and not _ABBREVIATION.search(prose[end : s.start()])
    )
    stop = next(stops, None)
    if stop is not None:
        starts.append(stop + len(text[stop:]) - len(text[stop:].lstrip()))
    if not starts:
        return None
    start = min(starts)
    return b.line + text[:start].count("\n"), " ".join(text[start:].split())


def _cover(bs: list[Block]) -> None:
    """Mark each block tagged: its own tag, a caption's, or (a headline) the tags of the blocks it heads.

    A caption is a paragraph that carries a tag and introduces the list or table right below it: every bullet or
    row of that list or table takes its tag. A paragraph that opens with a tag bracket, its code spans blanked first,
    and sits right below a table or list ("[counted: one row per spirit]") is that table's or list's caption instead.
    A caption that opens "Caption for every table in this section" gives its tag to every table row of its section,
    subsections included; "Caption for every list in this section" to every bullet, and every paragraph inside a
    list. A bold headline takes its bullets' tags: it is tagged when a block of the list or table right below it is,
    or the paragraph right below it.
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


def scope_research(m: Map):
    """research.md: its numbered sections, 1 to the map's last."""
    numbered = re.compile(rf"[1-{m.sections}]\.\s")
    return lambda headings: len(headings) >= 2 and bool(numbered.match(headings[1]))


_UNREAD = ("references", "not reached", "belongs to one")


def scope_reader(headings: list[str]) -> bool:
    """A reader file: everything but its References, Not reached and "Belongs to one work" sections."""
    return not any(h.lower().startswith(_UNREAD) for h in headings[1:])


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


def reference_ids(lines: list[str]) -> frozenset[str]:
    """The ids of the first table under a file's "## References" heading. Its id column is headed "Id" or "#"; a
    "Code" column names the row as well. A bare number n is the id R<n>."""
    i = next((k for k, l in enumerate(lines) if re.match(r"^##\s+References\b", l)), None)
    if i is None:
        return frozenset()
    ids: set[str] = set()
    cols: dict[str, int] | None = None
    for l in lines[i + 1 :]:
        if re.match(r"^##\s", l):
            break
        if not l.strip().startswith("|"):
            if cols is not None:
                break  # the first table has ended
            continue
        cs = cells(l)
        if cols is None:
            names = [c.lower() for c in cs]
            cols = {h: names.index(h) for h in ("#", "id", "code") if h in names}
            continue
        if _TABLE_SEP.match(l.strip()):
            continue

        def get(h: str) -> str:
            j = cols.get(h)
            return cs[j] if j is not None and j < len(cs) else ""

        ident, code = (get("#") or get("id")).strip("`"), get("code")
        ids.update(n for n in (code, f"R{ident}" if ident.isdigit() else ident) if n)
    return frozenset(ids)


# ---------------------------------------------------------------------------------------------------- citations


@dataclass(frozen=True)
class Citation:
    line: int
    source: str | None  # a reader's short name, a file's path, or None: the citing file's own table
    id: str

    @property
    def label(self) -> str:
        return f"{self.source} {self.id}" if self.source else self.id


@cache
def _tokens(words: tuple[str, ...]) -> re.Pattern:
    word = "|".join(sorted(words, key=len, reverse=True))
    return re.compile(
        rf"(?P<path>(?<![\w/.-]){_PATH}\b)"
        rf"|(?P<reader>\b(?:{word})\b)"
        r"|(?P<range>\bR(?P<ra>\d+)\s+to\s+R?(?P<rb>\d+)\b)"
        r"|(?P<id>\bR(?P<in>\d+)\b)"
    )


def citations(block: Block, m: Map, default: str | None = None) -> list[Citation]:
    """The R<n> ids a block's tag brackets (and bare id brackets such as "[R13]") cite.

    The source starts as `default` in each bracket (None: the citing file's own table) and changes where a reader's
    name or a file's path opens a segment or comes just before an id; it carries across ";", so "[read: format R2;
    R5]" cites format R5.
    """
    out = []
    text = block.cited
    tokens = _tokens(tuple(m.readers))
    for br in _BRACKET.finditer(text):
        body = br.group(1)
        flat = " ".join(body.split())
        if not (_TAG_START.match(flat) or _BARE_IDS.fullmatch(flat)):
            continue
        source = default
        for t in tokens.finditer(body):
            at = block.line + text[: br.start(1) + t.start()].count("\n")
            named = t.group("path") or t.group("reader")
            if named:
                # A name opens a segment ("[read: format R2; capture R5]") or is followed by an id ("from L75,
                # format R16"); elsewhere it is a word ("every format quoted in R19").
                seg = body[: t.start()].rsplit(";", 1)[-1]
                if _SEGMENT_START.fullmatch(seg) or _ID_NEXT.match(body, t.end()):
                    source = named
                continue
            if t.group("range"):
                a, b = int(t.group("ra")), int(t.group("rb"))
            else:
                a = b = int(t.group("in"))
            for n in range(a, b + 1):
                out.append(Citation(at, source, f"R{n}"))
    return out


def repository_root(start: Path) -> Path | None:
    start = start.resolve()
    return next((d for d in (start, *start.parents) if (d / ".git").exists()), None)


class Folder:
    """A research folder, and the References tables its files cite, read once each."""

    def __init__(self, root: Path, m: Map):
        self.root = root
        self.map = m
        self.repository = repository_root(root)

    @cache
    def ids(self, path: Path) -> frozenset[str]:
        if path.exists():
            return reference_ids(path.read_text(encoding="utf-8").splitlines())
        # A sparse worktree lacks some committed files: read the file as HEAD holds it.
        if self.repository is None:
            return frozenset()
        try:
            rel = path.resolve().relative_to(self.repository.resolve())
        except ValueError:
            return frozenset()
        shown = subprocess.run(["git", "-C", str(self.repository), "show", f"HEAD:{rel.as_posix()}"], capture_output=True, text=True)
        return reference_ids(shown.stdout.splitlines()) if shown.returncode == 0 else frozenset()

    def target(self, c: Citation, citing: Path) -> Path | None:
        """The file whose References table the citation names."""
        source = c.source
        if source is None:
            return citing
        if source in self.map.readers:
            return self.root / self.map.readers[source]
        if "/" not in source:
            return self.root / source
        return self.repository / source if self.repository else None

    def resolves(self, c: Citation, citing: Path) -> bool:
        path = self.target(c, citing)
        return path is not None and c.id in self.ids(path)
