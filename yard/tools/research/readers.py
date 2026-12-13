"""What tags.py reads in a game's research folder: blocks, References tables, citations and addresses.

The folder (`docs/yard/<game>/research/`) holds research.md, which joins the reader files, and the reader files
themselves. Its reader map is the game's own: the table in research.md whose header starts "| Short name | File |",
each row a reader's short name and the files it wrote; the first Markdown file of a row is the reader's file. A
citation names a reader by its short name ("genre R32"), names a file by its repository path
("docs/yard/<game>/research/deckbuilders.md R3"), or names neither and cites the citing file's own References table
("R32"). Only R<n> ids are resolved, against the first table under the cited file's "## References" heading. Section
marks, finding numbers and the ledger's row codes are not ids.

One rule set for every game, the harness's (yard/harness/stages/T1.unit.md and T1.verifier.md): every claim is tagged,
a block that holds a tag ends with one (a sentence after its last tag is an untagged tail), every citation resolves,
and no source is named by an address. Promoted from the second and third games' copies (ask T1-tools, 2026-12-10),
whose block rules it keeps unchanged.
"""
from __future__ import annotations

import re
import subprocess
from dataclasses import dataclass
from functools import cache
from pathlib import Path

RESEARCH = "research.md"


@dataclass(frozen=True)
class Map:
    """One game's research folder: its readers, as research.md's table names them."""

    readers: dict[str, str]  # a reader's short name, as citations write it, and its file in the folder


_MAP_HEADER = re.compile(r"^\s*\|\s*short name\s*\|\s*files?\s*\|", re.I)
_MD_FILE = re.compile(r"`([^`]+\.md)`|(?<![\w/.-])([\w.-]+\.md)\b")


def map_of(folder: Path) -> Map:
    """The reader map research.md's table gives: {short name: the first Markdown file its row names}. A folder with no
    research.md, or a research.md with no such table, has no readers."""
    path = folder / RESEARCH
    if not path.is_file():
        return Map({})
    readers: dict[str, str] = {}
    lines = path.read_text(encoding="utf-8").splitlines()
    i = next((k for k, line in enumerate(lines) if _MAP_HEADER.match(line)), None)
    if i is None:
        return Map({})
    for line in lines[i + 1 :]:
        if not line.strip().startswith("|"):
            break
        if _TABLE_SEP.match(line.strip()):
            continue
        cs = cells(line)
        if len(cs) < 2 or not cs[0].strip("` "):
            continue
        m = _MD_FILE.search(cs[1])
        if m and (m.group(1) or m.group(2)) != RESEARCH:
            readers[cs[0].strip("` ")] = m.group(1) or m.group(2)
    return Map(readers)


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


# The data files of a research folder searched for addresses with its Markdown (asks T1-sources-address and
# T1-data-address, 2026-12-13): a source named in references/sources.json, a belongs row's why or a nested folder's
# census is as public as a sentence of research.md.
DATA = (".json", ".txt")


def data_files(folder: Path) -> list[Path]:
    """Every .json and .txt file under a research folder, nested folders included, in path order."""
    return sorted(p for p in folder.rglob("*") if p.is_file() and p.suffix in DATA and "__pycache__" not in p.parts)


# A tag that says nothing of what it rests on (ask T1-tags-bare, 2026-12-13): the contract asks "[counted: how, over
# what]", "[read Rn]" or a path, and "[inferred: from ...]"; "[judged]" alone is a judgment and needs nothing more.
BARE = ("read", "counted", "inferred")
_BARE_SEGMENT = re.compile(r"\s*(read|counted|inferred)\s*[.:]?\s*")
_DEFINED = re.compile(r"`\[(read|counted|inferred)\]`\s*:")


def defined_bare(lines: list[str]) -> frozenset[str]:
    """The tag words a file's head (its lines before the first section heading) defines for use bare, as a file's
    convention: "`[counted]`: measured or counted by ..."."""
    head = []
    for line in lines:
        h = _HEADING.match(line)
        if h and len(h.group(1)) >= 2:
            break
        head.append(line)
    return frozenset(m.group(1) for line in head for m in _DEFINED.finditer(line))


def bare_tags(b: "Block") -> list[tuple[int, str]]:
    """(line, the bracket) for each tag bracket of a block with a segment that is a bare read, counted or inferred:
    "[counted]", or "[read R3, R4; inferred]" for its second segment."""
    out = []
    prose = b.prose
    for br in _BRACKET.finditer(prose):
        body = br.group(1)
        if not _TAG_START.match(" ".join(body.split())):
            continue
        for seg in re.split(r";|,(?=\s*(?:read|counted|inferred|judged)\b)", body):
            m = _BARE_SEGMENT.fullmatch(seg)
            if m:
                out.append((b.line + prose[: br.start()].count("\n"), m.group(1), br.group()))
    return out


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


def untagged_tail(b: Block) -> tuple[int, str] | None:
    """(its line, its text) when a sentence follows the block's own last tag: the tag covers what comes before it, so
    a claim after it has none. A clause that runs on after the tag ("[read R1], and ...") is the tagged sentence's.
    Rows, whose tags sit in their cells, and headlines are not read."""
    if b.kind in ("row", "headline"):
        return None
    prose = b.prose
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
    start = end + _TAIL_LEAD.match(prose, end).end() - end
    rest = prose[start:]
    if not re.match(r"[A-Z0-9]", rest):
        return None
    return b.line + prose[:start].count("\n"), " ".join(rest.split())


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


_NUMBERED = re.compile(r"\d+\.\s")


def scope_research(headings: list[str]) -> bool:
    """research.md: its numbered sections ("## 1. Findings" to the last), not its preamble, its gate or what follows
    the numbered sections (its References, its "Belongs to one work" table)."""
    return len(headings) >= 2 and bool(_NUMBERED.match(headings[1]))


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
    id: str  # an R<n> id; "" for a path cited whole ("[read: docs/yard/x.md section 6]"): the file must exist
    unknown: bool = False  # the source is a name in a reader's place that no row of the reader table holds

    @property
    def label(self) -> str:
        if self.unknown:
            return f"{self.source} {self.id} (no reader '{self.source}' in research.md's table)"
        if not self.id:
            return f"{self.source} (no such file)"
        return f"{self.source} {self.id}" if self.source else self.id


@cache
def _tokens(words: tuple[str, ...]) -> re.Pattern:
    # No reader: a pattern that never matches, so an empty alternative never shadows an id.
    word = "|".join(re.escape(w) for w in sorted(words, key=len, reverse=True)) or "(?!)"
    return re.compile(
        rf"(?P<path>(?<![\w/.-]){_PATH}\b)"
        rf"|(?P<reader>(?<![\w-])(?:{word})(?![\w-]))"
        r"|(?P<range>\bR(?P<ra>\d+)\s+to\s+R?(?P<rb>\d+)\b)"
        r"|(?P<id>\bR(?P<in>\d+)\b)"
        # A name in a reader's place, just before an id, that the reader table may not hold.
        r"|(?P<word>(?<![\w/.-])[A-Za-z][\w-]*(?![\w/.-])(?=\s+R\d))"
    )


# Words a citation says before an id that are not a reader's name ("[inferred: from R4]", "[counted: lines of R19]").
_CONNECTORS = frozenset({"read", "counted", "inferred", "judged", "from", "also", "and", "see", "in", "per", "cf", "as", "after", "via", "under", "of", "on", "by", "at", "with", "the"})


def citations(block: Block, m: Map, default: str | None = None) -> list[Citation]:
    """The R<n> ids a block's tag brackets (and bare id brackets such as "[R13]") cite.

    The source starts as `default` in each bracket (None: the citing file's own table) and changes where a reader's
    name or a file's path opens a segment or comes just before an id; it carries across ";", so "[read: format R2;
    R5]" cites format R5, but not into a segment that opens a new tag: "[read: format R2; read R5]" cites the citing
    file's own R5 (ask T1-cite-carry, 2026-12-13: such ids were read against the other file, and passed where it
    held them too).
    """
    out = []
    text = block.cited
    tokens = _tokens(tuple(m.readers))
    # A reader's file named by its stem ("what-binds" for `what-binds.md`) is that reader.
    stems = {f.rsplit("/", 1)[-1].removesuffix(".md"): short for short, f in m.readers.items()}
    unknown = False
    for br in _BRACKET.finditer(text):
        body = br.group(1)
        flat = " ".join(body.split())
        if not (_TAG_START.match(flat) or _BARE_IDS.fullmatch(flat)):
            continue
        source = default
        files: dict[str, Citation] = {}  # repository paths cited whole, until an id cites from one
        segment = 0
        for t in tokens.finditer(body):
            at = block.line + text[: br.start(1) + t.start()].count("\n")
            seg = body[: t.start()].rsplit(";", 1)[-1]
            if body[: t.start()].count(";") != segment:
                segment = body[: t.start()].count(";")
                if _TAG_START.match(body[body.rfind(";", 0, t.start()) + 1 :].lstrip()):
                    source, unknown = default, False
            if t.group("word"):
                # Only in a reader's place, opening a segment: a word there no table row holds is a misnamed reader,
                # which before fell back silently to the citing file's own table (ask T1-cite-resolve).
                w = t.group("word")
                if m.readers and _SEGMENT_START.fullmatch(seg) and w.lower() not in _CONNECTORS:
                    source, unknown = (stems[w], False) if w in stems else (w, True)
                continue
            named = t.group("path") or t.group("reader")
            if named:
                # A name opens a segment ("[read: format R2; capture R5]") or is followed by an id ("from L75,
                # format R16"); elsewhere it is a word ("every format quoted in R19").
                if _SEGMENT_START.fullmatch(seg) or _ID_NEXT.match(body, t.end()):
                    source, unknown = named, False
                # A repository path is a citation of its file too, which must exist ("[read: docs/yard/x.md section 6]").
                if t.group("path") and "/" in named:
                    files.setdefault(named, Citation(at, named, ""))
                continue
            if t.group("range"):
                a, b = int(t.group("ra")), int(t.group("rb"))
            else:
                a = b = int(t.group("in"))
            files.pop(source or "", None)
            for n in range(a, b + 1):
                out.append(Citation(at, source, f"R{n}", unknown and source is not None))
        out.extend(files.values())
    return out


def repository_root(start: Path) -> Path | None:
    start = start.resolve()
    return next((d for d in (start, *start.parents) if (d / ".git").exists()), None)


class Folder:
    """A research folder, and the References tables its files cite, read once each."""

    def __init__(self, root: Path, m: Map, repository: Path | None = None):
        self.root = root
        self.map = m
        # A copy of a folder outside its repository (a plant's) names the repository its path citations are read in.
        self.repository = repository if repository is not None else repository_root(root)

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
        if self.repository is None:
            return None
        # `run/` is the game's run folder, as a brief names it (yard/runs/<game>/), the research folder's game.
        if source.startswith("run/"):
            return self.repository / "yard" / "runs" / self.root.parent.name / source.removeprefix("run/")
        return self.repository / source

    def resolves(self, c: Citation, citing: Path) -> bool:
        if c.unknown:
            return False
        path = self.target(c, citing)
        if path is None:
            return False
        if c.id == "":
            return self.exists(path)
        return c.id in self.ids(path)

    def exists(self, path: Path) -> bool:
        """Whether a file is here, or in HEAD of the repository (a sparse worktree lacks some committed files)."""
        if path.exists():
            return True
        if self.repository is None:
            return False
        try:
            rel = path.resolve().relative_to(self.repository.resolve())
        except ValueError:
            return False
        return subprocess.run(["git", "-C", str(self.repository), "cat-file", "-e", f"HEAD:{rel.as_posix()}"], capture_output=True).returncode == 0
