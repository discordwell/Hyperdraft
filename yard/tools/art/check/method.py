#!/usr/bin/env python3
"""The method of a measure: a hash of the code a measure runs, so a reading recorded by it is good while that code is.

  method.py MAIN.py ENTRY [ALIAS=FILE.py ...]   prints the method, "reads:" and 12 hex

The method is taken over what the measure reads, not over its whole file: the top-level definitions the entry function
reaches (by name, and through an alias module's attributes, as screen.py reaches measure.py's functions as M.<name>),
every other top-level statement (imports, and anything run when the module loads), each with its comments, its
docstrings and its blank lines left out. A function added beside the measure, a comment or a docstring moves nothing;
a change to any line the measure can run moves it. Where a reached definition looks a name up at run time (getattr,
globals, vars, locals, eval, exec, __import__), what it reaches cannot be read, and that file is hashed whole.

A method recorded before this one (12 hex, a hash of the whole files) is still current while those files are unchanged:
pixels.ts reads that form too.
"""
import ast
import hashlib
import io
import sys
import tokenize
from pathlib import Path

PREFIX = "reads:"
DYNAMIC = {"getattr", "globals", "vars", "locals", "eval", "exec", "__import__"}


def _top_names(node):
    """The names a top-level statement binds."""
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
        return {node.name}
    if isinstance(node, ast.Assign):
        return {n.id for t in node.targets for n in ast.walk(t) if isinstance(n, ast.Name)}
    if isinstance(node, (ast.AnnAssign, ast.AugAssign)) and isinstance(node.target, ast.Name):
        return {node.target.id}
    return set()


def _is_main_guard(node):
    t = node.test if isinstance(node, ast.If) else None
    return (
        isinstance(t, ast.Compare)
        and isinstance(t.left, ast.Name)
        and t.left.id == "__name__"
        and any(isinstance(c, ast.Constant) and c.value == "__main__" for c in t.comparators)
    )


def _is_docstring(node):
    return isinstance(node, ast.Expr) and isinstance(node.value, ast.Constant) and isinstance(node.value.value, str)


def _uses(node, aliases):
    """The names a statement reads, and per alias the attributes it reads of it; whether it looks a name up at run time."""
    names, attrs, dynamic = set(), {a: set() for a in aliases}, False
    for n in ast.walk(node):
        if isinstance(n, ast.Name):
            names.add(n.id)
            if n.id in DYNAMIC:
                dynamic = True
        elif isinstance(n, ast.Attribute) and isinstance(n.value, ast.Name) and n.value.id in aliases:
            attrs[n.value.id].add(n.attr)
    return names, attrs, dynamic


class _Module:
    def __init__(self, path):
        self.path = Path(path)
        self.text = self.path.read_text()
        self.tree = ast.parse(self.text)
        self.lines = self.text.splitlines()
        self.comments = {}
        for tok in tokenize.generate_tokens(io.StringIO(self.text).readline):
            if tok.type == tokenize.COMMENT:
                self.comments[tok.start[0]] = tok.start[1]
        self.dropped = set()
        for n in ast.walk(self.tree):
            body = getattr(n, "body", None) if isinstance(n, (ast.Module, ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)) else None
            if body and _is_docstring(body[0]) and self._whole_lines(body[0]):
                self.dropped.update(range(body[0].lineno, body[0].end_lineno + 1))
        self.stmts = [s for s in self.tree.body if not _is_main_guard(s)]
        self.binds = {}
        for i, s in enumerate(self.stmts):
            for name in _top_names(s):
                self.binds.setdefault(name, []).append(i)

    def _whole_lines(self, node):
        before = self.lines[node.lineno - 1][: node.col_offset]
        after = self.lines[node.end_lineno - 1][node.end_col_offset :]
        return before.strip() == "" and (after.strip() == "" or after.strip().startswith("#"))

    def source(self, node):
        start = min([node.lineno] + [d.lineno for d in getattr(node, "decorator_list", [])])
        out = []
        for row in range(start, node.end_lineno + 1):
            if row in self.dropped:
                continue
            line = self.lines[row - 1]
            if row in self.comments:
                line = line[: self.comments[row]]
            line = line.rstrip()
            if line.strip() != "":
                out.append(line)
        return "\n".join(out)


def reads_method(main, entry, aliases=None):
    """The method of the measure `entry` of `main`: "reads:" and 12 hex (the module docstring says what it covers)."""
    return reads(main, entry, aliases)[0]


def reads(main, entry, aliases=None):
    """The method, and per file the top-level statements it covers (their first lines), or "whole" for a file hashed whole."""
    aliases = dict(aliases or {})
    mods = {None: _Module(main), **{a: _Module(p) for a, p in aliases.items()}}
    keep = {k: set() for k in mods}
    whole = set()
    todo = [(None, entry)]
    if entry not in mods[None].binds:
        raise ValueError(f"{main}: no top-level {entry}")
    for key, m in mods.items():  # every statement that binds no name runs when the module loads
        for i, s in enumerate(m.stmts):
            if not _top_names(s) and not _is_docstring(s):
                keep[key].add(i)
                names, attrs, _ = _uses(s, aliases if key is None else {})
                todo += [(key, n) for n in names] + [(a, n) for a, ns in attrs.items() for n in ns]
    seen = set()
    while todo:
        key, name = todo.pop()
        if (key, name) in seen:
            continue
        seen.add((key, name))
        m = mods[key]
        for i in m.binds.get(name, []):
            keep[key].add(i)
            names, attrs, dynamic = _uses(m.stmts[i], aliases if key is None else {})
            if dynamic:
                whole.add(key)
            todo += [(key, n) for n in names] + [(a, n) for a, ns in attrs.items() for n in ns]
    h = hashlib.sha256()
    covered = {}
    for key in [None, *sorted(aliases)]:
        m = mods[key]
        h.update(f"\x00{key or ''}\x00".encode())
        if key in whole:
            h.update(m.text.encode())
            covered[m.path.name] = "whole"
        else:
            h.update("\n\n".join(m.source(m.stmts[i]) for i in sorted(keep[key])).encode())
            covered[m.path.name] = [m.lines[m.stmts[i].lineno - 1].strip() for i in sorted(keep[key])]
    return PREFIX + h.hexdigest()[:12], covered


def main(argv):
    show = "--list" in argv
    argv = [a for a in argv if a != "--list"]
    if len(argv) < 2:
        print(__doc__, file=sys.stderr)
        return 2
    aliases = dict(a.split("=", 1) for a in argv[2:])
    m, covered = reads(argv[0], argv[1], aliases)
    print(m)
    if show:
        for f, c in covered.items():
            print(f"{f}: {'hashed whole' if c == 'whole' else ''}")
            for line in [] if c == "whole" else c:
                print(f"  {line}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
