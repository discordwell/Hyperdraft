"""`frontend/src/wiki/kit/` is a copy of yardkit's files that nobody edits: what is there is what `frontend/kit-wiki.mjs` took out of the commit in `from.json`."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

KIT = Path(__file__).resolve().parents[2] / "frontend/src/wiki/kit"
FROM = json.loads((KIT / "from.json").read_text())
IMPORT = re.compile(r"""(?:from|import)\s*\(?["'](\.[^"']+)["']""")
FILES = {p.relative_to(KIT).as_posix(): p for folder in ("shell", "wiki") for p in (KIT / folder).rglob("*") if p.is_file()}


def blob(path: Path) -> str:
    """The name git gives what is in a file."""
    data = path.read_bytes()
    return hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest()


def test_the_copy_is_as_it_was_taken():
    assert re.fullmatch(r"[0-9a-f]{40}", FROM["commit"])
    assert {name: blob(path) for name, path in FILES.items()} == FROM["files"], "changed by hand: changes go to yardkit, and `node kit-wiki.mjs` brings them"


def test_every_import_in_it_is_found():
    missing = [f"{name}: {to}" for name, path in FILES.items() for to in IMPORT.findall(path.read_text(encoding="utf-8")) if not (path.parent / to).resolve().is_file()]
    assert missing == []
    assert {re.sub(r"\.tsx?$", ".d.ts", name) for name in FILES} == {p.relative_to(KIT / "types").as_posix() for p in (KIT / "types").rglob("*.ts")}
