#!/usr/bin/env python3
"""The roguelikes' published folder: its steps, for publish.sh, first-switch.sh and deploy.sh.

    <shelf>/live.json                       which version of each game is live: {"games": [row, ...]}
    <shelf>/<id>/<version>/version.json     that build's row, and the SHA-256 of each of its files
    <shelf>/<id>/<version>/build/           the build
    <shelf>/<id>/<version>/differences/     its page and scripts as differences from those of versions before it (differences.py)
    <shelf>/.incoming/                      copies on their way in, named by nothing

``src/server/shelf.py`` serves what live.json names. A row is what the front door lists of a game; in live.json it also
has "published" (when it went live) and "was", the rows of the versions before, newest first, each with "until".

A version is named by its commit and by a hash of its row and every file, so one name is one content for good. Every
step that changes the folder holds the one lock, and live.json is replaced whole, so two publishes at once both land
and a reader sees one state or the next. A copy is read back and compared, file by file, before it gets its name:
a half copied build is never live.

On the machine that publishes:
    describe BUILD PIN OUT                  OUT/version.json for BUILD (PIN: {id, commit, art, note, news, date}); prints
                                            the version, and the art folder its client reads as it starts, if it does
    prove SITE COPY...                      each copied version, as a visitor of SITE gets it
    shown SITE ID VERSION                   that SITE lists that version and opens its page
On the machine that serves (publish.sh sends this file to its python3 over ssh):
    begin SHELF ID VERSION                  "have", or "send <folder to copy into> <version to link from, or ->"
    take SHELF ID VERSION [COPY] [SERVICE]  make it live (SERVICE: the run log service's service.json, whose formats it checks)
    back SHELF ID                           the version before is live again; prints it
    off SHELF ID                            the game leaves the shelf
    state SHELF                             what is live
    adopt SHELF BUILDS                      every build in BUILDS (games.json and a folder a game, as an image held them)
    ready SHELF SITE                        whether every game SITE lists now is live here as well, at the same commit

Python 3.9's standard library only: it runs on whatever the host has.
"""

from __future__ import annotations

import fcntl
import gzip
import hashlib
import http.client
import json
import os
import re
import shutil
import sys
import tempfile
import time
import urllib.parse
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path

ID = re.compile(r"[a-z0-9][a-z0-9-]*")
VERSION = re.compile(r"[0-9a-f]{7,40}-[0-9a-f]{12}")
ART = re.compile(r"art-runs/[A-Za-z0-9_][A-Za-z0-9_./-]*")
# The two files of a build's own picture (picture.py), and the sixteen dots of it that go with the list itself.
PICTURE = re.compile(r"assets/shelf-[0-9a-f]{12}(?:-small)?\.webp")
FAINT = re.compile(r"data:image/webp;base64,[A-Za-z0-9+/]{1,2000}={0,2}")
# How long the files of a version that was replaced stay, for the pages still open on it. The newest one stays for good:
# it is what `back` goes to.
KEEP = timedelta(days=7)
STALE_COPY = timedelta(days=1)
LOCK_WAIT = 120.0


class Refused(Exception):
    """Why a step was not done. Nothing that is live changed."""


def now() -> datetime:
    return datetime.now(timezone.utc).replace(microsecond=0)


def read(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def write(path: Path, value: dict) -> None:
    """``path`` replaced whole: a reader, or a power cut, finds the old file or the new one."""
    part = path.with_name(f".{path.name}.{os.getpid()}")
    with part.open("w", encoding="utf-8") as f:
        f.write(json.dumps(value, ensure_ascii=False, indent=1) + "\n")
        f.flush()
        os.fsync(f.fileno())
    os.replace(part, path)


@contextmanager
def locked(shelf: Path):
    with (shelf / ".lock").open("w") as f:
        end = time.monotonic() + LOCK_WAIT
        while True:
            try:
                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() > end:
                    raise Refused(f"another publish has held {shelf}/.lock for {LOCK_WAIT:.0f} s") from None
                time.sleep(0.05)
        yield


# A build and its description.


def hashes(build: Path) -> dict[str, str]:
    files = {}
    for path in sorted(build.rglob("*")):
        if path.is_symlink() or not (path.is_dir() or path.is_file()):
            raise Refused(f"{path.relative_to(build)} is no regular file")
        if path.is_file():
            files[path.relative_to(build).as_posix()] = hashlib.sha256(path.read_bytes()).hexdigest()
    return files


def named(row: dict, files: dict[str, str]) -> str:
    content = json.dumps([{k: v for k, v in row.items() if k != "version"}, files], sort_keys=True).encode()
    return f"{row['commit']}-{hashlib.sha256(content).hexdigest()[:12]}"


def picture(said: object) -> dict | None:
    """{src, small, faint} of what picture.json or a row says, or None where that is no picture's."""
    if not isinstance(said, dict) or not all(isinstance(said.get(k), str) for k in ("src", "small", "faint")):
        return None
    if not PICTURE.fullmatch(said["src"]) or not PICTURE.fullmatch(said["small"]) or not FAINT.fullmatch(said["faint"]):
        return None
    return {k: said[k] for k in ("src", "small", "faint")}


def pictured(build: Path, files: dict[str, str]) -> dict:
    """{"picture": ...} where the build holds one; nothing where it does not, so that build keeps the version name it had."""
    try:
        said = picture(read(build / "picture.json")) if "picture.json" in files else None
    except ValueError:
        said = None
    return {"picture": said} if said and said["src"] in files and said["small"] in files else {}


def described(build: Path, pin: dict) -> dict:
    """What version.json says of ``build``: from its entry.json (yard's `pnpm shelf:build`) and the game's release pin."""
    gid = pin["id"]
    entry = read(build / "entry.json")
    files = hashes(build)
    if entry["id"] != gid:
        raise Refused(f"{gid}'s build names itself {entry['id']}")
    if "index.html" not in files:
        raise Refused(f"{gid}'s build has no page ({gid}/index.html)")
    folder, style = pin.get("art"), entry.get("artStyle")
    if folder is not None and (not ART.fullmatch(folder) or ".." in folder.split("/")):
        raise Refused(f"{gid}'s pin names art {json.dumps(folder)}: a folder under art-runs/, or null")
    save_key = entry["saveKey"]
    row = {
        **{k: entry.get(k) for k in ("id", "game", "title", "hook", "formerly", "cover", "difficulties", "screen", "contentHash", "saveKey")},
        # A build made before entries named their prefix: its save key less the last name.
        "storage": entry.get("storage") or save_key[: save_key.rfind(".") + 1],
        "runlogFormat": entry["runlogFormat"],
        "wiki": "wiki/index.html" in files,
        # Only for a client that reads its pictures as it starts: any other holds them in its build.
        "art": {"folder": folder, "style": style} if folder and style and f"art/{style}/status.json" in files else None,
        "commit": pin["commit"],
        "note": pin.get("note"),
        # {said, at}: what is new, one line of at most 90 letters, and when; the front page shows it until the game is opened.
        "news": pin.get("news"),
        "date": pin.get("date"),
        # The front page's picture of this build, taken as it was published (picture.py).
        **pictured(build, files),
    }
    row["version"] = named(row, files)
    return {"row": row, "files": files}


def whole(copy: Path, gid: str, version: str) -> None:
    """Refuses a copy that is not, file by file, the version it says."""
    try:
        said = read(copy / "version.json")
        held = hashes(copy / "build")
    except (OSError, ValueError) as e:
        raise Refused(f"the copy of {gid} {version} is not whole ({e})") from None
    wrong = sorted(f for f in said["files"].keys() | held.keys() if said["files"].get(f) != held.get(f))
    if wrong:
        raise Refused(f"the copy of {gid} {version} is not whole: {len(wrong)} files differ, {wrong[0]} first")
    if (said["row"]["id"], said["row"]["version"], named(said["row"], said["files"])) != (gid, version, version):
        raise Refused(f"the copy is of {said['row']['id']} {said['row']['version']}, not of {gid} {version}")


# The folder. Every function below that takes ``games`` works on live.json's list; its caller holds the lock.


def live(shelf: Path) -> list[dict]:
    try:
        return read(shelf / "live.json")["games"]
    except FileNotFoundError:
        return []


def folder(shelf: Path, row: dict) -> Path:
    return shelf / row["id"] / row["version"]


def left(game: dict) -> list[dict]:
    """The versions before the one that follows ``game``: ``game`` itself, then those before it."""
    return [{**{k: v for k, v in game.items() if k != "was"}, "until": now().isoformat()}, *game.get("was", [])]


def clash(row: dict, others: list[dict]) -> str | None:
    for g in others:
        # localStorage is the whole site's: the second game would overwrite the first's save, settings, runs or queue.
        for key, what in (("saveKey", "save key"), ("storage", "storage prefix")):
            if g[key] == row[key]:
                return f"{g['id']} and {row['id']} share one {what} ({row[key]})"
        if row["id"] in g["formerly"]:
            return f"{g['id']} was formerly {row['id']}: its redirect would hide the game"
        for old in set(row["formerly"]) & set(g["formerly"]):
            return f"{row['id']} was formerly {old}, and {g['id']} was too"
    return None


def put(games: list[dict], row: dict) -> list[dict]:
    """``games`` with ``row`` live: in its own place, or that of the game it was formerly, else last."""
    own = [g for g in games if g["id"] == row["id"] or g["id"] in row["formerly"]]
    others = [g for g in games if g not in own]
    why = clash(row, others)
    if why:
        raise Refused(why)
    if any(g["version"] == row["version"] for g in own):
        return games
    was = [w for g in own for w in left(g) if w["version"] != row["version"]]
    fresh = {**row, "published": now().isoformat(), "was": was}
    place = games.index(own[0]) if own else len(games)
    return [*(g for g in games[:place] if g in others), fresh, *(g for g in games[place:] if g in others)]


def save(shelf: Path, games: list[dict]) -> None:
    """Names ``games`` live, then deletes the versions nothing names any more, and the differences of all but the last two."""
    at = now()
    kept = [{**g, "was": [w for i, w in enumerate(g["was"]) if i == 0 or at - datetime.fromisoformat(w["until"]) < KEEP]} for g in games]
    write(shelf / "live.json", {"games": kept})
    keep = {folder(shelf, v) for g in kept for v in (g, *g["was"])}
    asked = {folder(shelf, v) for g in kept for v in (g, *g["was"][:1])}
    for path in shelf.glob("*/*"):
        if ID.fullmatch(path.parent.name) and VERSION.fullmatch(path.name) and path not in asked:
            # What a browser was told to keep of it stays known (differences.py): told.json is not in this folder.
            shutil.rmtree(path / "differences" / "made" if path in keep else path, ignore_errors=True)
    for path in (shelf / ".incoming").glob("*"):
        if at.timestamp() - path.stat().st_mtime > STALE_COPY.total_seconds():
            shutil.rmtree(path, ignore_errors=True)


def begin(shelf: Path, gid: str, version: str) -> str:
    if not ID.fullmatch(gid) or not VERSION.fullmatch(version):
        raise Refused(f"{gid} {version} is no game's id and version")
    if not shelf.is_dir():
        raise Refused(f"{shelf} is not there: the site has no published folder yet (scripts/roguelike/first-switch.sh)")
    if (shelf / gid / version).is_dir():
        return "have"
    (shelf / ".incoming").mkdir(exist_ok=True)
    copy = Path(tempfile.mkdtemp(prefix=f"{gid}-", dir=shelf / ".incoming"))
    copy.chmod(0o755)
    base = next((folder(shelf, g) for g in live(shelf) if g["id"] == gid), None)
    return f"send {copy} {base or '-'}"


def take(shelf: Path, gid: str, version: str, copy: Path | None, service: Path | None = None) -> None:
    try:
        name(shelf, gid, version, copy, service)
    finally:
        if copy:
            shutil.rmtree(copy, ignore_errors=True)  # Gone already when it became the version's folder.


def name(shelf: Path, gid: str, version: str, copy: Path | None, service: Path | None) -> None:
    if copy:
        whole(copy, gid, version)
    with locked(shelf):
        home = shelf / gid / version
        if copy and not home.is_dir():
            home.parent.mkdir(exist_ok=True)
            os.rename(copy, home)
        if not home.is_dir():
            raise Refused(f"{gid} {version} is not here any more: publish it again")
        row = read(home / "version.json")["row"]
        if service and service.is_file() and row["runlogFormat"] not in read(service)["runlogFormat"]:
            raise Refused(f"{gid} sends run log format {row['runlogFormat']}; the site's run log service reads {read(service)['runlogFormat']}: deploy the site first")
        save(shelf, put(live(shelf), row))


def back(shelf: Path, gid: str) -> str:
    with locked(shelf):
        games = live(shelf)
        game = next((g for g in games if g["id"] == gid), None)
        if game is None:
            raise Refused(f"{gid} is not on the shelf")
        if not game["was"]:
            raise Refused(f"{gid} has no version before {game['version']}")
        before = {**game["was"][0], "published": now().isoformat(), "was": left({**game, "was": game["was"][1:]})}
        del before["until"]
        if not folder(shelf, before).is_dir():
            raise Refused(f"{folder(shelf, before)} is gone")
        save(shelf, [before if g is game else g for g in games])
        return before["version"]


def off(shelf: Path, gid: str) -> None:
    with locked(shelf):
        games = live(shelf)
        if all(g["id"] != gid for g in games):
            raise Refused(f"{gid} is not on the shelf")
        save(shelf, [g for g in games if g["id"] != gid])


def adopt(shelf: Path, builds: Path) -> None:
    """The builds an image held, published as they are and in their order. Again, it takes only what changed since."""
    for g in read(builds / "games.json")["games"]:
        said = described(builds / g["id"], {**g, "art": g["art"]["folder"] if g["art"] else None})
        version = said["row"]["version"]
        copy = None
        step = begin(shelf, g["id"], version).split(" ")
        if step[0] == "send":
            copy = Path(step[1])
            shutil.copytree(builds / g["id"], copy / "build")
            write(copy / "version.json", said)
        take(shelf, g["id"], version, copy)


def state(shelf: Path) -> str:
    games = live(shelf)
    wide = max((len(g["id"]) for g in games), default=0)
    lines = [f"{g['id']:{wide}}  {g['version']}  live since {g['published']}" + (f", before it {g['was'][0]['version']}" if g["was"] else "") for g in games]
    return "\n".join(lines) or "no game is published"


# What a visitor gets.


class Site:
    """One connection to a site, kept open. ``get`` gives (status, headers, body), the body as it was before gzip."""

    def __init__(self, base: str):
        at = urllib.parse.urlsplit(base)
        self.path = at.path.rstrip("/")
        self.connection = (http.client.HTTPSConnection if at.scheme == "https" else http.client.HTTPConnection)(at.netloc, timeout=20)

    def ask(self, method: str, path: str, body: bytes | None = None) -> tuple[int, http.client.HTTPMessage, bytes]:
        for again in (True, False):
            try:
                self.connection.request(method, self.path + urllib.parse.quote(path), body, {"Accept-Encoding": "gzip", "Content-Type": "application/json"})
                r = self.connection.getresponse()
                data = r.read()
                return r.status, r.headers, gzip.decompress(data) if r.headers.get("Content-Encoding") == "gzip" else data
            except (OSError, http.client.HTTPException) as e:
                self.connection.close()
                if not again:
                    raise Refused(f"{path} was not answered ({type(e).__name__}: {e})") from None
        raise AssertionError

    def games(self) -> list[dict]:
        status, _, body = self.ask("GET", "/roguelike/games.json")
        if status != 200:
            raise Refused(f"/roguelike/games.json answered {status}")
        return json.loads(body)["games"]


def shown(site: Site, gid: str, version: str) -> str:
    """That ``site`` lists ``gid`` in ``version`` and opens its page. Refuses, saying what it gives."""
    listed = next((g for g in site.games() if g["id"] == gid), None)
    if listed is None or "version" not in listed:
        raise Refused(f"the site {'does not list ' + gid if listed is None else 'does not read the published folder yet (scripts/roguelike/first-switch.sh)'}")
    if listed["version"] != version:
        raise Refused(f"the site's {gid} is {listed['version']}, not {version}: another publish came after this one")
    status, headers, _ = site.ask("GET", f"/roguelike/{gid}/")
    if status != 200 or headers["X-Game-Version"] != version:
        raise Refused(f"/roguelike/{gid}/ answered {status}, version {headers['X-Game-Version']}, not {version}")
    return f"the site shows {gid} {version}"


def proved(site: Site, copy: Path) -> str:
    """That ``site`` gives a visitor the version in ``copy``: its page, scripts, wiki and questions, byte for byte."""
    row = read(copy / "version.json")["row"]
    gid, version, build = row["id"], row["version"], copy / "build"
    shown(site, gid, version)
    page = (build / "index.html").read_text(encoding="utf-8")
    names = ["", *re.findall(r'(?:src|href)="\./(assets/[^"]+)"', page), "save-format.json", *(f for f in ("wiki/index.html", "wiki/ask.json") if (build / f).is_file())]
    for name in names:
        status, headers, body = site.ask("GET", f"/roguelike/{gid}/{name}")
        if status != 200 or headers["X-Game-Version"] != version or body != (build / (name or "index.html")).read_bytes():
            raise Refused(f"/roguelike/{gid}/{name} answered {status}, version {headers['X-Game-Version']}, {len(body)} bytes: not this version's")
    says = [f"{len(names)} files byte for byte"]
    if (build / "wiki" / "ask.json").is_file():
        # An empty question is refused (400) by the route that has read this version's wiki, and no model is asked.
        status, headers, body = site.ask("POST", f"/roguelike/{gid}/ask", b'{"q": ""}')
        off = status == 503 and json.loads(body).get("reason") == "off"
        if headers["X-Game-Version"] != version or not (status == 400 or off):
            raise Refused(f"/roguelike/{gid}/ask answered {status}, version {headers['X-Game-Version']}: its questions are not answered from this version")
        says.append("questions are switched off on the site" if off else "its questions")
    else:
        says.append("no questions (the build holds none)")
    return f"{gid} {version}: {', '.join(says)}"


def ready(shelf: Path, base: str) -> str:
    """The ids live here. Refuses while the site at ``base`` lists a game that is not, at that commit: a site that reads
    this folder would lose it, or go back."""
    here = {g["id"]: g for g in live(shelf)}
    for g in here.values():
        if not (folder(shelf, g) / "build" / "index.html").is_file():
            raise Refused(f"{g['id']} is named live, but {folder(shelf, g)} holds no page")
    if not here:
        raise Refused("no game is published")
    try:
        shown = Site(base).games()
    except Refused as e:
        print(f"the site does not answer now ({e}); its games were not compared", file=sys.stderr)
        shown = []
    for g in shown:
        if g["id"] not in here or here[g["id"]]["commit"] != g["commit"]:
            raise Refused(f"the site shows {g['id']} at {g['commit']}, and the published folder has {here[g['id']]['commit'] if g['id'] in here else 'none'}")
    return " ".join(here)


def main(argv: list[str]) -> int:
    step, *rest = argv or [""]
    try:
        if step == "describe":
            build, pin, out = map(Path, rest)
            said = described(build, read(pin))
            write(out / "version.json", said)
            print(said["row"]["version"], (said["row"]["art"] or {}).get("folder", ""))
        elif step == "prove":
            site = Site(rest[0])
            for copy in rest[1:]:
                print(proved(site, Path(copy)))
        elif step == "begin":
            print(begin(Path(rest[0]), rest[1], rest[2]))
        elif step == "take":
            take(Path(rest[0]), rest[1], rest[2], *(Path(p) if p != "-" else None for p in rest[3:5]))
        elif step == "ready":
            print(ready(Path(rest[0]), rest[1]))
        elif step == "shown":
            print(shown(Site(rest[0]), rest[1], rest[2]))
        elif step == "back":
            print(back(Path(rest[0]), rest[1]))
        elif step == "off":
            off(Path(rest[0]), rest[1])
        elif step == "adopt":
            adopt(Path(rest[0]), Path(rest[1]))
        elif step == "state":
            print(state(Path(rest[0])))
        else:
            print(__doc__, file=sys.stderr)
            return 2
    except Refused as e:
        print(f"ERROR: {e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
