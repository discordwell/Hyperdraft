"""Every name the code uses exists, and no name of a file does harm on another machine.

A card's effect is run for the first time when somebody plays the card, so a misspelt or forgotten name waits for a
match. Magic had three at once (Spectral Denial, Johann, warp). This reads the source and runs none of it.
"""
import ast
import builtins
import enum
import os
import re
import symtable
from functools import lru_cache
from pathlib import Path

from src.engine import types

ROOT = Path(__file__).resolve().parents[1]
GIVEN = set(dir(builtins)) | {"__file__", "__name__", "__path__", "__doc__", "__spec__", "__package__"}


def _tables(table):
    yield table
    for child in table.get_children():
        yield from _tables(child)


@lru_cache(None)
def _read(path):
    """(its tables, the names at its top), with those that ``from ... import *`` brings."""
    source = path.read_text()
    tables = list(_tables(symtable.symtable(source, str(path), "exec")))
    known = {s.get_name() for s in tables[0].get_symbols() if s.is_assigned() or s.is_imported() or s.is_namespace()}
    known |= {s.get_name() for t in tables for s in t.get_symbols() if s.is_declared_global() and s.is_assigned()}
    if "import *" in source:
        for node in ast.parse(source).body:
            if isinstance(node, ast.ImportFrom) and node.names[0].name == "*":
                known |= _read(ROOT.joinpath(*node.module.split(".")).with_suffix(".py"))[1]
    return tables, known


def _missing(path):
    tables, known = _read(path)
    known = known | GIVEN
    for table in tables:
        names = (table.get_globals() if isinstance(table, symtable.Function)
                 else [s.get_name() for s in table.get_symbols() if s.is_global() and s.is_referenced()])
        for name in set(names) - known:
            yield f"{path.relative_to(ROOT)}: {name} in {table.get_name()} (line {table.get_lineno()})"


def test_every_name_the_code_uses_exists():
    missing = [line for path in sorted((ROOT / "src").rglob("*.py")) for line in _missing(path)]
    assert not missing, "\n".join(missing)


def test_every_event_a_card_names_exists():
    """`EventType.X` is looked up when the card is played, as a name is: Burnout Protocol named an order of effects that is not
    there, and did nothing (2026-12-25)."""
    kinds = {name: set(kind.__members__) for name, kind in vars(types).items() if isinstance(kind, enum.EnumMeta)}
    named = re.compile(rf"\b({'|'.join(kinds)})\.([A-Z][A-Z0-9_]+)\b")
    missing = {f"{path.relative_to(ROOT)}: {kind}.{name}" for path in (ROOT / "src").rglob("*.py")
               for kind, name in named.findall(path.read_text()) if name not in kinds[kind]}
    assert not missing, "\n".join(sorted(missing))


def test_no_two_files_differ_only_in_their_letters_case():
    """The owner's Mac keeps one of such a pair and loses the other (ADDENDUM-60, 2026-12-24: `Board.tsx` beside `board.ts`)."""
    for top in ("src", "frontend", "tests", "scripts"):
        for folder, inner, files in os.walk(ROOT / top):
            inner[:] = [name for name in inner if name not in ("node_modules", "dist")]
            here: dict[str, str] = {}
            for name in (re.sub(r"\.tsx?$", "", name) for name in files):   # an import names neither .ts nor .tsx
                assert here.setdefault(name.lower(), name) == name, f"{folder}: {name} and {here[name.lower()]}"


def test_no_document_of_the_draft_door_names_a_path_of_somebodys_machine():
    """The repository is public, and such a path names the account it was written under."""
    for path in (ROOT / "docs" / "draft-door").rglob("*"):
        if path.is_file():
            assert not re.search(r"/private/tmp/|/Users/", path.read_text(errors="replace")), f"write <scratch>/ or <worktrees>/ in {path}"
