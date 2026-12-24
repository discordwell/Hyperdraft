#!/usr/bin/env python3
"""The front page's picture of a roguelike, taken of the very build that is being published (publish.sh).

    picture.py BUILD ID SITE        SITE: where the version before is live, or "none"

BUILD gets, before it is described and so before its version has a name:

    assets/shelf-<hash>.webp, assets/shelf-<hash>-small.webp      the picture, and the same for a phone
    picture.json                                                  {src, small, faint}: their names, and sixteen dots of it

so the picture travels with its version, is checked with it, and goes back with it. The pictures in the site's own build
were a day older than the games (the Mac's session, 2026-12-23).

It never stops a publish and always ends with 0. When no picture can be taken (no Playwright on this machine, the game's
moment in scripts/shelf/games.mjs is gone, more than 90 seconds, nearly one colour), it says why, and takes one that was
left here for the game: PUBLISH_PICTURES/<id>/ with shoot.mjs's three files, taken elsewhere of the build that was live
last. Where there is none, the version before lends its own. Either way picture.json says {"lent": true}, and the next
publish of this build tries again. A build that has a picture of its own keeps it.

Python 3.9's standard library only, as published.py.
"""

from __future__ import annotations

import fcntl
import hashlib
import os
import shutil
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import published

ROOT = Path(__file__).resolve().parents[2]
SHOOT = ROOT / "scripts" / "shelf" / "shoot.mjs"
LIMIT = float(os.environ.get("PUBLISH_PICTURE_LIMIT", "90"))
MOST = 400_000  # bytes; shoot.mjs keeps a picture under 118,000


class NoPicture(Exception):
    """Why there is none."""


def modules() -> str:
    """NODE_PATH with every place this repository's checkouts may hold Playwright in."""
    places = [os.environ.get("NODE_PATH", "")]
    git = subprocess.run(["git", "-C", str(ROOT), "rev-parse", "--path-format=absolute", "--git-common-dir"], capture_output=True, text=True)
    for top in dict.fromkeys([ROOT, *([Path(git.stdout.strip()).parent] if git.returncode == 0 else [])]):
        places += [str(p) for pattern in ("frontend/node_modules", "yard/node_modules", "yard/packages/*/node_modules") for p in sorted(top.glob(pattern))]
    return os.pathsep.join(p for p in places if p)


def taken(build: Path, gid: str, into: Path) -> dict:
    """shoot.mjs's three files of ``build`` in ``into``: {src, small} as bytes and the faint one as it is."""
    if not SHOOT.is_file():
        raise NoPicture(f"{SHOOT.relative_to(ROOT)} is not here")
    # Its own group: at the limit its browser goes with it.
    run = subprocess.Popen(["node", str(SHOOT), "--build", str(build), "--out", str(into), gid], cwd=ROOT, env={**os.environ, "NODE_PATH": modules()},
                           stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace", start_new_session=True)
    try:
        said, _ = run.communicate(timeout=LIMIT)
    except subprocess.TimeoutExpired:
        raise NoPicture(f"none after {LIMIT:.0f} s") from None
    finally:
        try:
            os.killpg(run.pid, signal.SIGKILL)
        except (ProcessLookupError, PermissionError):
            pass
        run.wait()
    if run.returncode != 0:
        if "Cannot find module 'playwright'" in said:
            raise NoPicture("Playwright is not on this machine")
        raise NoPicture(next((line for line in reversed(said.splitlines()) if line.startswith(f"{gid}: ")), said.strip()[-200:] or f"shoot.mjs ended with {run.returncode}"))
    return files_of(into)


def files_of(into: Path) -> dict:
    """shoot.mjs's three files."""
    return {"src": (into / "shelf.webp").read_bytes(), "small": (into / "shelf-small.webp").read_bytes(), "faint": (into / "faint.txt").read_text().strip()}


def left_here(gid: str) -> dict:
    """One that a machine with a browser took of this game and left on this one."""
    folder = os.environ.get("PUBLISH_PICTURES")
    if not folder or not (Path(folder) / gid / "faint.txt").is_file():
        raise NoPicture("none was left here for it")
    return files_of(Path(folder) / gid)


def lent(gid: str, base: str) -> dict:
    """The picture of the version that is live at ``base``."""
    if base == "none":
        raise NoPicture("no site to borrow one from")
    site = published.Site(base)
    row = next((g for g in site.games() if g["id"] == gid), {})
    picture = published.picture(row.get("picture"))
    if picture is None:
        raise NoPicture("the version before has none")
    files = {}
    for key in ("src", "small"):
        status, _, body = site.ask("GET", f"/roguelike/{gid}/{picture[key]}")
        if status != 200:
            raise NoPicture(f"the version before does not give its own ({status})")
        files[key] = body
    return {**files, "faint": picture["faint"]}


def put(build: Path, picture: dict, more: dict) -> None:
    """The files under names of their content, then picture.json, which names them."""
    if not all(data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) <= MOST for data in (picture["src"], picture["small"])):
        raise NoPicture("what came is no WebP of a picture's size")
    name = hashlib.sha256(picture["src"] + picture["small"]).hexdigest()[:12]
    names = {"src": f"assets/shelf-{name}.webp", "small": f"assets/shelf-{name}-small.webp"}
    said = published.picture({**names, "faint": picture["faint"]})
    if said is None:
        raise NoPicture("its faint copy cannot be read")
    (build / "assets").mkdir(exist_ok=True)
    for old in (build / "assets").glob("shelf-*.webp"):  # one that was lent before
        if published.PICTURE.fullmatch(f"assets/{old.name}"):
            old.unlink()
    for key, file in names.items():
        (build / file).write_bytes(picture[key])
    published.write(build / "picture.json", {**said, **more})


def held(build: Path) -> bool:
    try:
        said = published.read(build / "picture.json")
    except (OSError, ValueError):
        return False
    return not said.get("lent") and published.picture(said) is not None and all((build / said[k]).is_file() for k in ("src", "small"))


def art_elsewhere(build: Path) -> bool:
    """Whether its client reads its paintings from the host's art folder, so that here it would draw stand-ins."""
    try:
        return bool(published.read(build.parent / "pin.json").get("art")) and any(build.glob("art/*/status.json"))
    except (OSError, ValueError):
        return False


def main(build: Path, gid: str, base: str) -> str:
    elsewhere = art_elsewhere(build)
    build = build.resolve()  # the cache's own folder, so that it is taken once for a build
    with open(Path(tempfile.gettempdir()) / f"yard-picture-{hashlib.sha256(str(build).encode()).hexdigest()[:16]}.lock", "w") as lock:
        end = time.monotonic() + LIMIT + 10
        while True:  # another publish of the same build may be taking it now
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except BlockingIOError:
                if time.monotonic() > end:
                    return "none: another publish is still taking it"
                time.sleep(0.2)
        if held(build):
            return "the one this build has"
        into = Path(tempfile.mkdtemp(prefix="yard-picture."))
        try:
            if elsewhere:
                raise NoPicture("its paintings are on the host, not in its build")
            began = time.monotonic()
            put(build, taken(build, gid, into), {})
            return f"taken of this build in {time.monotonic() - began:.0f} s"
        except (NoPicture, OSError, ValueError) as e:
            why = f"WARNING: none was taken ({e})"
        finally:
            shutil.rmtree(into, ignore_errors=True)
        try:
            put(build, left_here(gid), {"lent": True})
            return f"{why}; the one that was left here for it"
        except (NoPicture, OSError, ValueError):
            pass
        try:
            put(build, lent(gid, base), {"lent": True})
            return f"{why}; the version before lends its own"
        except (NoPicture, published.Refused, OSError, ValueError, KeyError, TypeError, AttributeError) as e:
            return f"{why}; {e}, so the shelf shows the site's own"


if __name__ == "__main__":
    print(f"   picture: {main(Path(sys.argv[1]), sys.argv[2], sys.argv[3])}")
