#!/usr/bin/env python3
"""Paths as a public repository may hold them: from the repository's root, and the home folder as ~.

  paths.py fix FOLDER [--dry-run]

The image tool writes each picture's provenance (<out>.json) with paths shown so (`shown`). fix rewrites the JSON and
JSONL files under FOLDER that already hold an absolute path (a provenance file written before, a measure's output
saved by hand): every string that is a path under a repository becomes the path from its root, one under the home
folder becomes ~/..., and a home folder named inside a longer string (an error message) becomes ~. It prints one line
a file it changes and a last line of counts, and changes nothing else; run again, it changes nothing.
"""
import argparse
import json
import os
import re
import sys
from pathlib import Path

def home():
    """The home folder, read when asked ($HOME), so a test can give its own."""
    return os.path.expanduser("~")


# The repository's top folders a game's files sit under, read from the checkout this tool is in.
TOP = {"art-runs", "yard", "docs"}


def repo_root(path):
    """The work tree holding `path` (a folder with a .git entry, a file in a linked worktree), or None."""
    p = Path(path)
    for d in [p, *p.parents]:
        if (d / ".git").exists():
            return d
    return None


def shown(path):
    """`path` as a public file may hold it: from its repository's root, else under ~, else as it is."""
    p = str(path)
    if not os.path.isabs(p):
        return p
    h = home()
    root = repo_root(Path(p).parent)
    # A home folder kept in git (its dotfiles) is no repository of the game's: a path in it is shown under ~.
    if root is not None and str(root) != h and not h.startswith(str(root) + os.sep):
        return os.path.relpath(p, root)
    # A checkout since removed (a lane's, a builder's): the path from the repository's top folder it names.
    parts = Path(p).parts
    for i, part in enumerate(parts):
        if part in TOP and i > 0 and root is None:
            return str(Path(*parts[i:]))
    if p == h or p.startswith(h + os.sep):
        return "~" + p[len(h):]
    return p


def public(value):
    """A JSON value with every path in it shown (`shown`), and a home folder named in a longer string as ~."""
    if isinstance(value, dict):
        return {k: public(v) for k, v in value.items()}
    if isinstance(value, list):
        return [public(v) for v in value]
    if isinstance(value, str):
        if os.path.isabs(value) and "\n" not in value and " " not in value.strip():
            return shown(value)
        # A home folder named in a longer string, then the rest of a path or the string's end.
        return re.sub(re.escape(home()) + r"(?=[/\s\"'\])]|$)", "~", value)
    return value


def fix_file(path, dry_run=False):
    """Rewrites one JSON or JSONL file with its paths shown; True when it changed (or would)."""
    text = Path(path).read_text()
    if path.suffix == ".jsonl":
        lines = text.splitlines()
        out = []
        for line in lines:
            if not line.strip():
                out.append(line)
                continue
            out.append(json.dumps(public(json.loads(line)), ensure_ascii=False))
        new = "\n".join(out) + ("\n" if text.endswith("\n") else "")
        changed = [json.loads(a) for a in lines if a.strip()] != [json.loads(b) for b in out if b.strip()]
    else:
        data = json.loads(text)
        fixed = public(data)
        changed = fixed != data
        indent = 1 if "\n \"" in text and "\n  \"" not in text else 2
        new = json.dumps(fixed, indent=indent, ensure_ascii=False) + "\n"
    if changed and not dry_run:
        Path(path).write_text(new)
    return changed


def cmd_fix(a):
    folder = Path(a.folder)
    files = sorted(p for p in folder.rglob("*") if p.suffix in (".json", ".jsonl") and p.is_file())
    changed = 0
    for f in files:
        try:
            if fix_file(f, a.dry_run):
                changed += 1
                print(f"{'would fix' if a.dry_run else 'fixed'} {f}")
        except (json.JSONDecodeError, UnicodeDecodeError) as e:
            print(f"skipped {f}: not JSON ({e})", file=sys.stderr)
    print(json.dumps({"files": len(files), "changed" if not a.dry_run else "would_change": changed}))
    return 0


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("fix", help="rewrite the absolute paths in a folder's JSON files")
    f.add_argument("folder")
    f.add_argument("--dry-run", action="store_true", help="say what would change, change nothing")
    a = ap.parse_args(argv)
    return {"fix": cmd_fix}[a.cmd](a)


if __name__ == "__main__":
    sys.exit(main())
