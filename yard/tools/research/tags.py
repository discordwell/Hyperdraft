#!/usr/bin/env python3
"""List every untagged block, every citation that does not resolve and every address in a game's research files.

  python3 yard/tools/research/tags.py --dir docs/yard/<game>/research [FILE.md ...] [--json] [--repo DIR]

With no FILE, it reads research.md and every reader file research.md's table of short names and files names (the
game's reader map, readers.py `map_of`). A FILE is read by the map of the folder --dir names, or, without --dir, of
the folder the file is in. --repo names the repository a path-form citation is read in, for a copy of a research
folder made outside it (a plant's); by default it is the repository the folder is in.

research.md is read in its numbered sections (## 1. to the last). Any other file is read whole, except its
References, Not reached and "Belongs to one work" sections and fenced code. A block (a bullet, a paragraph, a table
row or a bold headline) is tagged when it holds "[read", "[counted", "[inferred" or "[judged"; when it is a row or
bullet of a table or list right below a caption (a paragraph that carries a tag); or, as a bold headline, when a block
under it is tagged. Headings are never listed. A block that holds a tag must also end with one: a sentence after its
last tag is an untagged tail, since the tag covers the claims before it and not one after.

A citation is an R<n> id in a tag bracket or a bare id bracket ("[R13]"). It resolves when the first table under
"## References" in the file it names holds that id: the reader's file for a reader's short name ("format R3"), the
file at a repository path ("docs/yard/<game>/research/deckbuilders.md R3"), or the citing file itself when it names
neither; a segment after ";" that opens a new tag names its own source. A folder with no research.md yet (a unit's
own run, before the join) reads each of its Markdown files as a reader by its stem, so a name before an id that is no
file's is listed.

An address is anything holding "://" or starting "www.", or a dotted name ending in a common top-level domain. Every
line is searched, References rows, code spans and fenced code included: a source is named by what it is, never by
an address (yard/harness/stages/T1.unit.md). With --dir and no FILE, every .json and .txt file under the folder,
nested folders included, is searched too: references/sources.json, belongs/*.json, a census (asks T1-sources-address,
T1-data-address).

A tag bracket's segment that is a bare "read", "counted" or "inferred" ("[counted]", "[read R3; inferred]") is listed:
the contract asks "[counted: how, over what]", "[read Rn]" or a path, and "[inferred: from ...]". A file whose head
(its lines before the first section heading) defines the bare tag as its convention ("`[counted]`: measured by ...")
may use it (ask T1-tags-bare).

Prints   <file>:<line>: untagged: <the block's first 80 characters>
         <file>:<line>: untagged tail: <the sentence after the block's last tag, its first 80 characters>
         <file>:<line>: bare tag: <the bracket>
         <file>:<line>: unresolved: <the citation>
         <file>:<line>: address: <the address>
         <file>: missing: a reader file research.md names
With --json, one object instead: {"files", "data", "blocks", "citations", "listed": [{"file", "line", "kind", "what"}]},
"data" the data files searched for addresses.
Exits 0 when nothing is listed, 1 otherwise, 2 on a bad argument or a folder with no research.md.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

from readers import RESEARCH, Folder, Map, addresses, bare_tags, blocks, citations, data_files, defined_bare, map_of, scope_reader, scope_research, untagged_tail


def units_map(folder: Path) -> Map:
    """A folder with no reader table yet (a unit's own run, before the join): each Markdown file a reader by its stem,
    so a citation of a reader the folder has resolves, and a name before an id that is no file's is listed (ask
    T1-tags-no-map, 2026-12-13: "[read: nosuch R1]" passed every unit's own run and failed only at the join)."""
    return Map({p.stem: p.name for p in sorted(folder.glob("*.md")) if p.name != RESEARCH})


def findings(path: Path, m: Map, counts: dict[str, int] | None = None, repo: Path | None = None) -> list[tuple[int, str, str]]:
    """(line, kind, what) for one file, in line order. `counts` gathers its blocks and citations."""
    lines = path.read_text(encoding="utf-8").splitlines()
    folder = Folder(path.parent, m, repo)
    scope = scope_research if path.name == RESEARCH else scope_reader
    defined = defined_bare(lines)
    out = []
    for b in blocks(lines, scope):
        if counts is not None:
            counts["blocks"] = counts.get("blocks", 0) + 1
        if not b.tagged:
            out.append((b.line, "untagged", b.first()))
        elif tail := untagged_tail(b):
            out.append((tail[0], "untagged tail", tail[1][:80]))
        out += [(line, "bare tag", bracket[:80]) for line, word, bracket in bare_tags(b) if word not in defined]
        for c in citations(b, m):
            if counts is not None:
                counts["citations"] = counts.get("citations", 0) + 1
            if not folder.resolves(c, path):
                out.append((c.line, "unresolved", c.label))
    out += [(n, "address", a) for n, line in enumerate(lines, 1) for a in addresses(line)]
    return sorted(out, key=lambda f: (f[0], f[1]))


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="tags.py", description=__doc__.split("\n\n")[0])
    p.add_argument("--dir", type=Path)
    p.add_argument("--json", action="store_true")
    p.add_argument("--repo", type=Path)
    p.add_argument("files", nargs="*", type=Path)
    args = p.parse_args(argv)
    if not args.files and args.dir is None:
        print("tags.py: give --dir, a FILE, or both", file=sys.stderr)
        return 2
    listed: list[dict] = []
    missing: list[str] = []
    counts: dict[str, int] = {}
    if args.files:
        files = args.files
    else:
        if not (args.dir / RESEARCH).is_file():
            print(f"tags.py: no {RESEARCH} in {args.dir}", file=sys.stderr)
            return 2
        m = map_of(args.dir)
        files = [args.dir / RESEARCH]
        for name in m.readers.values():
            f = args.dir / name
            if f.is_file():
                files.append(f)
            else:
                missing.append(str(f))
    for path in files:
        if not path.is_file():
            print(f"tags.py: no such file: {path}", file=sys.stderr)
            return 2
        folder = args.dir if args.dir is not None else path.parent
        m = map_of(folder)
        if not m.readers and not (folder / RESEARCH).is_file():
            m = units_map(folder)
        for line, kind, what in findings(path, m, counts, args.repo):
            listed.append({"file": str(path), "line": line, "kind": kind, "what": what})
    listed += [{"file": f, "line": 0, "kind": "missing", "what": "a reader file research.md names"} for f in missing]
    data = data_files(args.dir) if args.dir is not None and not args.files else []
    for path in data:
        titles = path.parent.name == "titles"
        searched = path.parent.name == "names" and path.name == "searched.json"
        for n, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
            # A titles list's titles, and the works a name search found, are works' names, and a work may be named
            # like an address: it names no source.
            if (titles and re.match(r'\s*"title"\s*:', line)) or (searched and re.fullmatch(r'\s*"(?:[^"\\]|\\.)*",?\s*', line)):
                continue
            listed += [{"file": str(path), "line": n, "kind": "address", "what": a} for a in addresses(line)]
    if args.json:
        print(json.dumps({"files": [str(f) for f in files], "data": [str(f) for f in data], "blocks": counts.get("blocks", 0), "citations": counts.get("citations", 0), "listed": listed}))
    else:
        for x in listed:
            print(f"{x['file']}: missing: {x['what']}" if x["kind"] == "missing" else f"{x['file']}:{x['line']}: {x['kind']}: {x['what']}")
    return 1 if listed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
