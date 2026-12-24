"""The published roguelikes: which are live, in which version, and which file of theirs an address names.

``scripts/roguelike/publish.sh`` writes the folder this reads; production mounts it read-only, outside the image:

    live.json                 {"games": [row, ...]}, in the shelf's order
    <id>/<version>/build/     one build: whole before live.json names it, never changed after

A row is what the front door lists of a game, with ``version``, the build that is live, and ``was``, the rows of the
versions it replaced, newest first. ``live.json`` is replaced whole, so its inode and times tell a new one from the one
last read: ``Shelf.now`` asks the disk that much on each request and reads the file only when it changed. A publish, a
new game and a step back are live on the next request, with no restart.

A page opened before a publish asks for its own build's files, by names the new build does not have: those are found in
the versions before (``Game.file``), kept some days. Pages and JSON are the live version's alone, or a wiki page the
new version dropped would answer for ever.
"""

from __future__ import annotations

import json
import logging
import re
from dataclasses import dataclass, field
from pathlib import Path

from .client_pages import file_inside

log = logging.getLogger(__name__)

NAME = re.compile(r"[a-z0-9][a-z0-9-]*")
STYLE = re.compile(r"[A-Za-z0-9_-]+")
#: The two files of a build's own picture for the front page (scripts/roguelike/picture.py), and sixteen dots of it.
PICTURE = re.compile(r"assets/shelf-[0-9a-f]{12}(?:-small)?\.webp")
FAINT = re.compile(r"data:image/webp;base64,[A-Za-z0-9+/]{1,2000}={0,2}")
ART_FOLDER = re.compile(r"art-runs/[A-Za-z0-9_][A-Za-z0-9_./-]*")
PAGES = (".html", ".json")
HASHED = "assets/"
VERSION_HEADER = "X-Game-Version"


@dataclass(frozen=True)
class Version:
    """One build of a game, and the finals folder its pictures are read from when they are not in the build."""

    id: str
    version: str
    build: Path
    style: str | None = None
    art: Path | None = None

    def file(self, name: str) -> Path | None:
        if self.art is not None and name.startswith(f"art/{self.style}/"):
            return file_inside(self.art, name.removeprefix(f"art/{self.style}/"))
        return file_inside(self.build, name)

    def pictures(self, style: str) -> Path:
        """The folder the pictures of ``style`` (a STYLE, never a path) are in."""
        return self.art if self.art is not None and style == self.style else self.build / "art" / style


@dataclass(frozen=True)
class Game:
    id: str
    live: Version
    was: tuple[Version, ...]

    def file(self, name: str) -> tuple[Path, Version] | None:
        """The file ``name`` names, and the version it is of."""
        lasting = name.startswith(HASHED) or not name.endswith(PAGES)
        for version in (self.live, *self.was) if lasting else (self.live,):
            path = version.file(name)
            if path is not None:
                return path, version
        return None


@dataclass(frozen=True)
class Listing:
    """What one ``live.json`` says."""

    games: dict[str, Game] = field(default_factory=dict)
    #: An id a game was formerly served under, to its id now.
    moved: dict[str, str] = field(default_factory=dict)
    #: The games as the front door lists them.
    rows: list[dict] = field(default_factory=list)

    def find(self, game_id: str) -> Game | None:
        return self.games.get(self.moved.get(game_id, game_id))


def _version(root: Path, art_root: Path | None, row: dict) -> Version:
    if not NAME.fullmatch(row["id"]) or not NAME.fullmatch(row["version"]):
        raise ValueError(f"{row['id']!r} {row['version']!r} is not a game's id and version")
    build = root / row["id"] / row["version"] / "build"
    art = row.get("art")
    if art_root is None or not art or not STYLE.fullmatch(art["style"]) or not ART_FOLDER.fullmatch(art["folder"]) or ".." in art["folder"].split("/"):
        return Version(row["id"], row["version"], build)
    return Version(row["id"], row["version"], build, art["style"], art_root / art["folder"].removeprefix("art-runs/"))


def _listed(row: dict, live: Version) -> dict:
    """``row`` as the front door gets it: without the versions before, and with its picture only where that names two files of the live build."""
    said = {k: v for k, v in row.items() if k not in ("was", "picture")}
    p = row.get("picture")
    if not isinstance(p, dict) or not isinstance(p.get("faint"), str) or not FAINT.fullmatch(p["faint"]):
        return said
    for name in (p.get("src"), p.get("small")):
        if not isinstance(name, str) or not PICTURE.fullmatch(name) or live.file(name) is None:
            return said
    return {**said, "picture": {k: p[k] for k in ("src", "small", "faint")}}


def read_listing(root: Path, art_root: Path | None = None) -> Listing:
    rows = json.loads((root / "live.json").read_text())["games"]
    games = {r["id"]: Game(r["id"], _version(root, art_root, r), tuple(_version(root, art_root, w) for w in r.get("was", []))) for r in rows}
    moved = {old: r["id"] for r in rows for old in r.get("formerly") or [] if old not in games}
    return Listing(games, moved, [_listed(r, games[r["id"]].live) for r in rows])


class Shelf:
    """The folder at ``root``; ``art_root`` is the host's ``art-runs``, which a row's art folder is read from."""

    def __init__(self, root: Path, art_root: Path | None = None):
        self.root = root
        self.art_root = art_root
        self._stamp: tuple[int, int, int] | None = None
        self._listing = Listing()

    def now(self) -> Listing:
        """The games live at this moment. A ``live.json`` that cannot be read leaves the last one standing."""
        try:
            st = (self.root / "live.json").stat()
        except OSError:
            return self._listing
        stamp = (st.st_ino, st.st_mtime_ns, st.st_size)
        if stamp != self._stamp:
            self._stamp = stamp
            try:
                self._listing = read_listing(self.root, self.art_root)
            except (OSError, ValueError, KeyError, TypeError, AttributeError) as e:
                log.error("live.json could not be read (%s: %s): the games stay as they were", type(e).__name__, e)
        return self._listing
