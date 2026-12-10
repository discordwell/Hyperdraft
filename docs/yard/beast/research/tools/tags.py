#!/usr/bin/env python3
"""List every untagged block, every citation that does not resolve and every address in a game's research files.

  python3 tools/tags.py [--map GAME] FILE.md [FILE.md ...]

research.md is read in its numbered sections (## 1. to ## 9.). Any other file is read whole, except its References,
Not reached and "Belongs to one work" sections and fenced code. A block (a bullet, a paragraph, a table row or a
bold headline) is tagged when it holds "[read", "[counted", "[inferred" or "[judged"; when it is a row or bullet of
a table or list right below a caption (a paragraph that carries a tag); or, as a bold headline, when a block under
it is tagged. Headings are never listed. Under beast's map a block that holds a tag must also end with one: a
sentence after its last tag is an untagged tail, since the tag covers the claims before it and not one after.

A citation is an R<n> id in a tag bracket or a bare id bracket ("[R13]"). It resolves when the first table under
"## References" in the file it names holds that id: the reader's file for a reader's name ("format R3"), the file
at a repository path ("docs/yard/delve/research/deckbuilders.md R3"), or the citing file itself when it names
neither.

An address is anything holding "://" or starting "www.", or a dotted name ending in a common top-level domain. Every
line is searched, References rows, code spans and fenced code included.

GAME picks the reader map (readers.py MAPS): beast, the default, or delve, whose files kept addresses by its rules.

Prints   <file>:<line>: untagged: <the block's first 80 characters>
         <file>:<line>: untagged tail: <the sentence after the block's last tag, its first 80 characters>
         <file>:<line>: unresolved: <the citation>
         <file>:<line>: address: <the address>
Exits 0 when nothing is listed, 1 otherwise, 2 on a bad argument.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from readers import MAPS, RESEARCH, Folder, Map, addresses, blocks, citations, scope_reader, scope_research, untagged_tail


def findings(path: Path, m: Map) -> list[tuple[int, str, str]]:
    """(line, kind, what) for one file, in line order."""
    lines = path.read_text(encoding="utf-8").splitlines()
    folder = Folder(path.parent, m)
    scope = scope_research(m) if path.name == RESEARCH else scope_reader
    out = []
    for b in blocks(lines, scope):
        if not b.tagged:
            out.append((b.line, "untagged", b.first()))
        elif m.tails and (tail := untagged_tail(b)):
            out.append((tail[0], "untagged tail", tail[1][:80]))
        for c in citations(b, m, m.cites_by_default.get(path.name)):
            if not folder.resolves(c, path):
                out.append((c.line, "unresolved", c.label))
    if m.addresses:
        out += [(n, "address", a) for n, line in enumerate(lines, 1) for a in addresses(line)]
    return sorted(out, key=lambda f: (f[0], f[1]))


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="tags.py", description=__doc__.split("\n\n")[0])
    p.add_argument("--map", choices=sorted(MAPS), default="beast")
    p.add_argument("files", nargs="+", type=Path)
    args = p.parse_args(argv)
    listed = 0
    for path in args.files:
        if not path.is_file():
            print(f"tags.py: no such file: {path}", file=sys.stderr)
            return 2
        for line, kind, what in findings(path, MAPS[args.map]):
            print(f"{path}:{line}: {kind}: {what}")
            listed += 1
    return 1 if listed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
