"""Every name the code uses exists.

A card's effect is run for the first time when somebody plays the card, so a misspelt or forgotten name waits for a
match. Magic had three at once (Spectral Denial, Johann, warp). This reads the source and runs none of it.
"""
import ast
import builtins
import symtable
from functools import lru_cache
from pathlib import Path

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
