#!/usr/bin/env python3
"""Keep research.md's References list in step with the reader files' reference tables.

  python3 tools/refs.py new   [--dir DIR]
  python3 tools/refs.py check [--dir DIR]

new    Prints research.md References entries, numbered from the list's last + 1, for every reader row that no
       entry's closing bracket names yet: outside sources first, then repository documents. Rows with one
       normalised address merge into one entry. A row whose address an entry already holds gives no new entry;
       stderr names the entry whose bracket it joins.
check  Every reader row is named by some entry's bracket; every bracket id exists in its file; every added id
       is named once; an entry's address is the address of a row it names; every citation of a reader's R<n> or
       an added A<n> in research.md resolves; the entries are numbered 1 to N; a reader row's repository path
       starts at the repository's root. Exits 1 on any miss.

The readers are the eight files research.md merges (readers.py MERGED); check.md's rows are resolved, not
required. An address is normalised by dropping its scheme, a leading "www.", a trailing "/" or "." and a trailing
parenthesised note; a repository path is the path inside its backticks, as written. An address that is not one
(a bare site name such as "Wikipedia", or two paths in a sentence) merges with nothing, and an entry whose own
address or whose rows' addresses are all of that kind is not compared.
DIR is the research folder; by default the folder above this script.
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

from readers import ADDED, MERGED, READERS, RESEARCH, Folder, Row, blocks, citations, is_repository, normalise


def mergeable(address: str) -> bool:
    return bool(address) and not re.search(r"\s", address) and ("/" in address or "." in address)


def repository_top(start: Path) -> frozenset[str] | None:
    """The names at the root of the repository that holds `start`, checked out here or not (a sparse worktree
    lacks some); None outside a repository."""
    start = start.resolve()
    root = next((d for d in (start, *start.parents) if (d / ".git").exists()), None)
    if root is None:
        return None
    names = {p.name for p in root.iterdir()}
    tree = subprocess.run(["git", "-C", str(root), "ls-tree", "--name-only", "HEAD"], capture_output=True, text=True)
    return frozenset(names | set(tree.stdout.splitlines()) if tree.returncode == 0 else names)


def foreign_paths(folder: Folder) -> list[str]:
    """Reader rows whose repository path starts in a folder the repository's root does not hold, such as a
    worktree's own folder name ("yard-trunk/yard/..."): such a row merges with no other row for its file."""
    top = repository_top(folder.root)
    if top is None:
        return []
    out = []
    for reader in MERGED:
        for row in folder.rows(reader):
            a = normalise(row.where)
            first = a.split("/", 1)[0]
            if is_repository(row.where) and mergeable(a) and "/" in a and "." not in first and first not in top:
                out.append(f"{READERS[reader]}:{row.line}: {reader} {row.name}: {a} does not start at the repository's root")
    return out


def strangers(folder: Folder) -> list[str]:
    """Entries whose address is not the address of any row their bracket names (swapped brackets, a row moved)."""
    rows = {(row.reader, n): row for reader in READERS for row in folder.rows(reader) for n in row.names}
    out = []
    for e in folder.entries():
        own = normalise(e.address)
        theirs = {k: normalise(rows[k].where) for k in e.names if k in rows}
        compared = [a for a in theirs.values() if mergeable(a)]
        if mergeable(own) and compared and own not in compared:
            named = "; ".join(f"{r} {i}: {a}" for (r, i), a in theirs.items())
            out.append(f"{RESEARCH}:{e.line}: entry {e.number}'s address {own} is not its rows' ({named})")
    return out


def unnamed(folder: Folder) -> list[Row]:
    named = {(r, i) for e in folder.entries() for r, i in e.names}
    return [row for reader in MERGED for row in folder.rows(reader) if not any((reader, n) in named for n in row.names)]


def holders(folder: Folder) -> dict[str, int]:
    """Each address the list already holds, and the first entry that holds it: the addresses of the rows an
    entry names, and the entry's own."""
    rows = {(row.reader, n): row for reader in READERS for row in folder.rows(reader) for n in row.names}
    out: dict[str, int] = {}
    for e in folder.entries():
        for a in [normalise(rows[k].where) for k in e.names if k in rows] + [normalise(e.address)]:
            if mergeable(a):
                out.setdefault(a, e.number)
    return out


def entry_text(number: int, rows: list[Row]) -> str:
    first = rows[0]
    used = "; ".join(dict.fromkeys(r.used_for.rstrip(".") for r in rows if r.used_for))
    names = ", ".join(f"{r.reader} {r.name}" for r in rows)
    return f"{number}. {first.title.rstrip('.')}. {first.where.rstrip('.')}. Used for: {used}. [{names}]"


def new(folder: Folder) -> tuple[list[tuple[int, list[Row]]], list[str]]:
    """(each new entry's number and rows, notes on rows that join an entry already in the list)."""
    held = holders(folder)
    groups: dict[str, list[Row]] = {}
    joins: list[str] = []
    for row in unnamed(folder):
        a = normalise(row.where)
        if mergeable(a) and a in held:
            joins.append(f'entry {held[a]} holds {a}: add "{row.reader} {row.name}" to its bracket')
            continue
        groups.setdefault(a if mergeable(a) else f"{row.reader} {row.name}", []).append(row)
    last = max((e.number for e in folder.entries()), default=0)
    ordered = sorted(groups.values(), key=lambda rs: is_repository(rs[0].where))
    return list(enumerate(ordered, last + 1)), joins


def problems(folder: Folder) -> list[str]:
    out = [f"{READERS[r]}: missing" for r in MERGED if folder.lines(READERS[r]) is None]
    es = folder.entries()
    for k, e in enumerate(es, 1):
        if e.number != k:
            out.append(f"{RESEARCH}:{e.line}: entry {e.number} where {k} belongs")
            break
    added = Counter(i for e in es for r, i in e.names if r == ADDED)
    for e in es:
        if not e.names:
            out.append(f"{RESEARCH}:{e.line}: entry {e.number} has no bracket naming a reader row")
        for reader, ident in e.names:
            if reader == ADDED:
                if added[ident] > 1:
                    out.append(f"{RESEARCH}:{e.line}: entry {e.number}: added {ident} is named by more than one entry")
            elif reader not in READERS:
                out.append(f"{RESEARCH}:{e.line}: entry {e.number} names an unknown reader: {reader} {ident}")
            elif ident not in folder.ids(reader):
                out.append(f"{RESEARCH}:{e.line}: entry {e.number} names {reader} {ident}; {READERS[reader]} has no such row")
    out += [f"{READERS[row.reader]}:{row.line}: {row.reader} {row.name} is named by no entry" for row in unnamed(folder)]
    out += strangers(folder) + foreign_paths(folder)
    lines = folder.lines(RESEARCH) or []
    not_the_list = lambda h: not (len(h) >= 2 and h[1].lower().startswith("references"))
    for b in blocks(lines, not_the_list):
        out += [f"{RESEARCH}:{c.line}: unresolved: {c.label}" for c in citations(b, None) if not folder.resolves(c)]
    return out


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="refs.py", description=__doc__.split("\n\n")[0])
    p.add_argument("command", choices=["new", "check"])
    p.add_argument("--dir", type=Path, default=Path(__file__).resolve().parent.parent)
    args = p.parse_args(argv)
    folder = Folder(args.dir)
    if folder.lines(RESEARCH) is None:
        print(f"refs.py: no {RESEARCH} in {args.dir}", file=sys.stderr)
        return 2
    if args.command == "new":
        entries, joins = new(folder)
        for number, rows in entries:
            print(entry_text(number, rows))
        repo = sum(1 for _, rows in entries if is_repository(rows[0].where))
        span = f", numbered {entries[0][0]} to {entries[-1][0]}" if entries else ""
        print(f"refs.py: {len(entries)} new entries ({len(entries) - repo} outside, {repo} repository){span}", file=sys.stderr)
        for j in joins:
            print(f"refs.py: {j}", file=sys.stderr)
        return 0
    found = problems(folder)
    for line in found:
        print(line)
    return 1 if found else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
