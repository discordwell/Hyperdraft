"""A published folder for the tests, written by the steps a publish itself runs (scripts/roguelike/published.py), so
what the server reads here is what publish.sh leaves on the host."""

import importlib.util
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STEPS = ROOT / "scripts" / "roguelike" / "published.py"
_spec = importlib.util.spec_from_file_location("published", STEPS)
published = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(published)


def built(folder: Path, gid: str, files: dict | None = None, **entry) -> Path:
    """A build of ``gid`` in ``folder``: a page and its script, entry.json and save-format.json as shelf:build writes
    them, and ``files`` over them."""
    entry = {
        "id": gid, "game": gid, "title": gid.title(), "hook": None, "formerly": [], "cover": None, "difficulties": ["regular", "hard"], "artStyle": None,
        "screen": None, "contentHash": f"h-{gid}", "saveKey": f"yard.{gid}.save", "storage": f"yard.{gid}.", "runlogFormat": 1, **entry,
    }
    files = {
        "index.html": '<script type="module" src="./assets/index.js"></script>',
        "assets/index.js": f"console.log('{gid}')",
        "save-format.json": json.dumps({"key": entry["saveKey"], "contentHash": entry["contentHash"]}),
        "entry.json": json.dumps(entry),
        **(files or {}),
    }
    for name, data in files.items():
        path = folder / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data if isinstance(data, bytes) else data.encode("utf-8", "surrogatepass"))
    return folder


def put(shelf: Path, gid: str, files: dict | None = None, *, commit: str = "aaaaaaaa", art: str | None = None, note: str | None = None, news: dict | None = None, **entry) -> str:
    """Publishes a build of ``gid`` in ``shelf`` and returns its version."""
    shelf.mkdir(parents=True, exist_ok=True)
    incoming = shelf / ".incoming"
    incoming.mkdir(exist_ok=True)
    copy = incoming / f"test-{gid}"
    build = built(copy / "build", gid, files, **entry)
    said = published.described(build, {"id": gid, "commit": commit, "art": art, "note": note, "news": news, "date": "2026-12-21T00:00:00+00:00"})
    published.write(copy / "version.json", said)
    published.take(shelf, gid, said["row"]["version"], copy)
    return said["row"]["version"]


def folder(shelf: Path, gid: str) -> Path:
    """The live version's build."""
    game = next(g for g in published.live(shelf) if g["id"] == gid)
    return shelf / gid / game["version"] / "build"
