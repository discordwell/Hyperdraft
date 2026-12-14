"""Every Finance ``turn_data`` key that is written is read, and every key read is written.

A card that writes a flag nothing reads does nothing (Crossed Market's
"cannot attack or block", Spoofing Algo's Order lock, Lit-Market Decoy's free
Order); a card that reads a key nothing writes waits for nothing (Machine
Learning Optimizer's Arbitrage count, Rho Leverage Amplifier's host). This
census reads the source of ``src/engine/finance*.py`` and
``src/cards/finance/**/*.py`` with ``ast`` and fails on either.

A key is a string, or an f-string's literal prefix up to its first field, or
the literal left side of ``"prefix" + name``; a key held in a local name or
returned by a one-line key function is followed to that string.

- Written: an assignment or augmented assignment to ``turn_data[key]``, or
  ``turn_data.setdefault(key, ...)``.
- Read: ``turn_data.get(key)`` or ``turn_data.pop(key)``, a load of
  ``turn_data[key]`` (not inside an assignment to the same key, so a
  counter's own ``+ 1`` is not its reader), or ``name.startswith(key)`` where
  ``name`` is a loop variable over ``turn_data``, apart from
  ``_emit_turn_end``, whose preserve list only keeps keys.
"""

from __future__ import annotations

import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Each entry: key -> why it is allowed to be written and not read, or read and not written.
ALLOWED: dict[str, str] = {}


def _sources() -> dict[str, str]:
    paths = sorted(ROOT.glob("src/engine/finance*.py")) + sorted(ROOT.glob("src/cards/finance/**/*.py"))
    return {str(p.relative_to(ROOT)): p.read_text() for p in paths}


def _literal_key(node: ast.AST) -> str | None:
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    if isinstance(node, ast.JoinedStr):
        prefix = ""
        for part in node.values:
            if isinstance(part, ast.Constant):
                prefix += part.value
            else:
                break
        return prefix
    if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Add):
        return _literal_key(node.left)
    return None


def _key_functions(trees: dict[str, ast.Module]) -> dict[str, str]:
    """Functions whose body is one ``return <key>``: name -> key."""
    out = {}
    for tree in trees.values():
        for fn in ast.walk(tree):
            if isinstance(fn, ast.FunctionDef):
                body = [s for s in fn.body if not (isinstance(s, ast.Expr) and isinstance(s.value, ast.Constant))]
                if len(body) == 1 and isinstance(body[0], ast.Return) and body[0].value is not None:
                    key = _literal_key(body[0].value)
                    if key:
                        out[fn.name] = key
    return out


def _is_turn_data(node: ast.AST) -> bool:
    return (isinstance(node, ast.Attribute) and node.attr == "turn_data") or (
        isinstance(node, ast.Name) and node.id == "turn_data")


class _Census(ast.NodeVisitor):
    def __init__(self, path: str, key_fns: dict[str, str]):
        self.path = path
        self.key_fns = key_fns
        self.functions: list[ast.FunctionDef] = []
        self.written: list[tuple[str, str]] = []
        self.read: list[tuple[str, str]] = []
        self.unresolved: list[str] = []
        self._writing: list[str] = []  # keys the enclosing assignment writes

    # --- resolving a key expression -------------------------------------
    def _resolve(self, node: ast.AST) -> str | None:
        key = _literal_key(node)
        if key is not None:
            return key
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name) and node.func.id in self.key_fns:
            return self.key_fns[node.func.id]
        if isinstance(node, ast.Name):
            for fn in reversed(self.functions):
                for stmt in ast.walk(fn):
                    if (isinstance(stmt, ast.Assign) and len(stmt.targets) == 1
                            and isinstance(stmt.targets[0], ast.Name) and stmt.targets[0].id == node.id):
                        resolved = self._resolve(stmt.value)
                        if resolved is not None:
                            return resolved
        return None

    @staticmethod
    def _turn_data_loop_names(fn: ast.FunctionDef) -> set[str]:
        """Names a ``for`` loop or comprehension in ``fn`` binds while iterating ``turn_data``."""
        names = set()
        for node in ast.walk(fn):
            if isinstance(node, (ast.For, ast.comprehension)) and "turn_data" in ast.unparse(node.iter):
                names |= {n.id for n in ast.walk(node.target) if isinstance(n, ast.Name)}
        return names

    def _key(self, node: ast.AST) -> str | None:
        key = self._resolve(node)
        if key is None:
            self.unresolved.append(f"{self.path}:{node.lineno}: {ast.unparse(node)}")
        return key

    def _where(self, node: ast.AST) -> str:
        return f"{self.path}:{node.lineno}"

    # --- walking ----------------------------------------------------------
    def visit_FunctionDef(self, node: ast.FunctionDef) -> None:
        self.functions.append(node)
        self.generic_visit(node)
        self.functions.pop()

    visit_AsyncFunctionDef = visit_FunctionDef

    def _assigned_keys(self, targets) -> list[str]:
        keys = []
        for target in targets:
            if isinstance(target, ast.Subscript) and _is_turn_data(target.value):
                key = self._key(target.slice)
                if key is not None:
                    keys.append(key)
                    self.written.append((key, self._where(target)))
        return keys

    def visit_Assign(self, node: ast.Assign) -> None:
        keys = self._assigned_keys(node.targets)
        self._writing.append(keys)
        self.visit(node.value)
        self._writing.pop()
        for target in node.targets:
            if not (isinstance(target, ast.Subscript) and _is_turn_data(target.value)):
                self.visit(target)

    def visit_AugAssign(self, node: ast.AugAssign) -> None:
        keys = self._assigned_keys([node.target])
        self._writing.append(keys)
        self.visit(node.value)
        self._writing.pop()

    def _note_read(self, key: str | None, node: ast.AST) -> None:
        if key is not None and not any(key in keys for keys in self._writing):
            self.read.append((key, self._where(node)))

    def visit_Subscript(self, node: ast.Subscript) -> None:
        if _is_turn_data(node.value) and isinstance(node.ctx, ast.Load):
            self._note_read(self._key(node.slice), node)
        self.generic_visit(node)

    def visit_Call(self, node: ast.Call) -> None:
        func = node.func
        if isinstance(func, ast.Attribute) and _is_turn_data(func.value) and node.args:
            if func.attr in ("get", "pop"):
                self._note_read(self._key(node.args[0]), node)
            elif func.attr == "setdefault":
                key = self._key(node.args[0])
                if key is not None:
                    self.written.append((key, self._where(node)))
        elif (isinstance(func, ast.Attribute) and func.attr == "startswith" and node.args
              and isinstance(func.value, ast.Name) and self.functions
              and self.functions[-1].name != "_emit_turn_end"
              and func.value.id in self._turn_data_loop_names(self.functions[-1])):
            key = _literal_key(node.args[0])
            if key:
                self.read.append((key, self._where(node)))
        self.generic_visit(node)


def census(sources: dict[str, str]) -> dict[str, list[str]]:
    """The keys written and never read, read and never written, and unresolved."""
    trees = {path: ast.parse(text, filename=path) for path, text in sources.items()}
    key_fns = _key_functions(trees)
    written: dict[str, list[str]] = {}
    read: dict[str, list[str]] = {}
    unresolved: list[str] = []
    for path, tree in trees.items():
        visitor = _Census(path, key_fns)
        visitor.visit(tree)
        for key, where in visitor.written:
            written.setdefault(key, []).append(where)
        for key, where in visitor.read:
            read.setdefault(key, []).append(where)
        unresolved += visitor.unresolved
    return {
        "written_not_read": sorted(f"{k} ({', '.join(v)})" for k, v in written.items()
                                   if k not in read and k not in ALLOWED),
        "read_not_written": sorted(f"{k} ({', '.join(v)})" for k, v in read.items()
                                   if k not in written and k not in ALLOWED),
        "unresolved": sorted(unresolved),
        "keys": sorted(set(written) | set(read)),
    }


def test_every_finance_turn_data_key_written_is_read_and_read_is_written():
    found = census(_sources())
    assert found["unresolved"] == []
    assert found["written_not_read"] == []
    assert found["read_not_written"] == []
    assert len(found["keys"]) > 20


def test_the_census_fails_on_a_planted_unread_write_and_an_unwritten_read():
    planted = {
        "src/cards/finance/planted.py": (
            "def setup(obj, state):\n"
            "    state.turn_data[f'fin_planted_unread_{obj.id}'] = True\n"
            "    key = f'fin_planted_counter_{obj.id}'\n"
            "    state.turn_data[key] = state.turn_data.get(key, 0) + 1\n"
            "    return state.turn_data.get('fin_planted_never_written')\n"
        ),
    }
    found = census({**_sources(), **planted})
    assert [w.split(" ")[0] for w in found["written_not_read"]] == ["fin_planted_counter_", "fin_planted_unread_"]
    assert [r.split(" ")[0] for r in found["read_not_written"]] == ["fin_planted_never_written"]
