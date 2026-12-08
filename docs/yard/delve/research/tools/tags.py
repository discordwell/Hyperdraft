#!/usr/bin/env python3
"""List every untagged block and every citation that does not resolve, in delve's research files.

  python3 tools/tags.py FILE.md [FILE.md ...]

research.md is read in sections 1 to 8 only. Any other file is read whole, except its References and "Belongs to
one game" sections and fenced code. A block (a bullet, a paragraph, a table row or a bold headline) is tagged when
it holds "[read", "[counted", "[inferred" or "[judged"; when it is a row or bullet of a table or list right below a
caption (a paragraph that carries a tag); or, as a bold headline, when a block under it is tagged. Headings are
never listed.

A citation is an R<n> or A<n> id in a tag bracket or a bare id bracket ("[R13]"). It resolves when the reader it
names has that row in its References table, or, for "added An", when research.md's list has that entry. In a
reader file a bare id cites the file's own table; parity.md's cite genre.md's; research.md's must name a reader.

Prints   <file>:<line>: untagged: <the block's first 80 characters>
         <file>:<line>: unresolved: <the citation>
Exits 0 when nothing is listed, 1 otherwise.
"""
from __future__ import annotations

import sys
from pathlib import Path

from readers import (
    CITES_BY_DEFAULT,
    READERS,
    RESEARCH,
    Folder,
    blocks,
    citations,
    reference_rows,
    scope_reader,
    scope_research,
)


def findings(path: Path) -> list[tuple[int, str, str]]:
    """(line, "untagged" or "unresolved", what) for one file, in line order."""
    lines = path.read_text(encoding="utf-8").splitlines()
    folder = Folder(path.parent)
    by_file = {f: r for r, f in READERS.items()}
    own = None
    if path.name == RESEARCH:
        scope, default = scope_research, None
    elif path.name in by_file:
        scope, default = scope_reader, by_file[path.name]
    else:
        rows = reference_rows("self", lines)
        own = frozenset(n for r in rows for n in r.names)
        scope, default = scope_reader, CITES_BY_DEFAULT.get(path.name, "self" if rows else None)
    out = []
    for b in blocks(lines, scope):
        if not b.tagged:
            out.append((b.line, "untagged", b.first()))
        for c in citations(b, default):
            if not folder.resolves(c, own):
                out.append((c.line, "unresolved", c.label))
    return sorted(out, key=lambda f: (f[0], f[1]))


def main(argv: list[str]) -> int:
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__.strip())
        return 0 if argv else 2
    listed = 0
    for name in argv:
        path = Path(name)
        if not path.is_file():
            print(f"tags.py: no such file: {name}", file=sys.stderr)
            return 2
        for line, kind, what in findings(path):
            print(f"{name}:{line}: {kind}: {what}")
            listed += 1
    return 1 if listed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
