#!/usr/bin/env python3
"""A version's page and scripts as differences from those of the versions before it, for a browser that holds one of those.

    differences.py SHELF ID VERSION COPY      COPY: the folder VERSION is in until it is live, or - when it has its place

publish.sh sends this file to the python3 of the machine that serves, before the version is live. It writes
differences/ beside the version's build, which src/server/differences.py sends from:

    told.json                     each file a browser is told to keep, and the addresses it is of use for
    made/<file>.<sha-256>.dcz     that file as a difference from the one with that hash: "dcz" of RFC 9842

A browser holds the files of the version it last saw. Builds come many times a day, so a version gets the differences
from many before it, the newest first, until one of the limits below. From the build before, a script is a tenth of
itself and a page nothing; from a day before, a script is about half (2026-12-23). published.py deletes them when two
later versions are live. Each is turned back into the file here and compared before it can be sent.

Python 3.9's standard library and the zstd command (1.4.5 or later). Without that command no differences are made.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

# A name with its content's hash, as the bundler writes it: index-BEpuhEwP.js.
HASHED = re.compile(r"(assets/[A-Za-z0-9_./-]+)-[A-Za-z0-9_-]{8}(\.[a-z0-9]+)")
# The page has a second address in each version (src/server/differences.py), and is of use for the next by either.
PAGE = "{assets/page-*.html}?"
MAGIC = bytes.fromhex("5e2a4d1820000000")
# A script that goes out pressed in fewer bytes than this is left as it is.
SMALL = 4096
# What a browser must be able to unpack (RFC 9842, 5): with the length known, a script's own is the window it needs.
LARGE = 8 << 20
# A difference is kept when it is at most this part of the pressed script.
PAYS = 0.7
VERSIONS = 30
BYTES = 8_000_000
SECONDS = 15.0


def told(folder: Path) -> dict[str, str]:
    """told.json of the version in ``folder``: name to pattern. Of two scripts with one name before the hash the
    larger: the browser holds one for a pattern, the last it was sent."""
    sizes: dict[str, tuple[int, str]] = {}
    for path in (folder / "build" / "assets").rglob("*.br"):
        name = path.relative_to(folder / "build").as_posix()[:-3]
        hashed, size = HASHED.fullmatch(name), path.stat().st_size
        if hashed and size >= SMALL and (folder / "build" / name).stat().st_size < LARGE:
            pattern = f"{hashed.group(1)}-*{hashed.group(2)}"
            sizes[pattern] = max(sizes.get(pattern, (0, "")), (size, name))
    return {"index.html": PAGE, **{name: pattern for pattern, (_, name) in sorted(sizes.items())}}


def held(folder: Path) -> dict[str, tuple[Path, str]]:
    """What browsers were told to keep of the version in ``folder``: pattern to file and SHA-256."""
    try:
        files = json.loads((folder / "version.json").read_text(encoding="utf-8"))["files"]
        names = json.loads((folder / "differences" / "told.json").read_text(encoding="utf-8"))
    except FileNotFoundError:  # published before there were differences
        return {}
    return {pattern: (folder / "build" / name, files[name]) for name, pattern in names.items()}


def sent(file: Path) -> int:
    """The bytes ``file`` goes out in whole: as the build pressed it, or about as many as the proxy does."""
    pressed = Path(f"{file}.br")
    return pressed.stat().st_size if pressed.is_file() else len(zlib.compress(file.read_bytes()))


def difference(old: Path, sha: str, new: Path, level: int, out: Path) -> int:
    """Writes ``new`` as a difference from ``old`` to ``out`` and returns its size, or 0 where there is none to send."""

    def zstd(*args: str, read: bytes | None = None) -> bytes:
        # What it has to say is shown only when it fails: 1.5.5 gives advice on every file, however quiet it is asked to be.
        done = subprocess.run(["zstd", "-q", "-c", f"--patch-from={old}", *args], input=read, capture_output=True, timeout=60)
        if done.returncode:
            raise RuntimeError(f"zstd {args[0]} {new.name}: {done.stderr.decode(errors='replace').strip()}")
        return done.stdout

    if hashlib.sha256(old.read_bytes()).hexdigest() != sha:
        return 0  # the browser holds what was published, not this
    said = zstd(f"-{level}", str(new))
    if len(said) > PAYS * sent(new) or zstd("-d", read=said) != new.read_bytes():
        return 0
    out.parent.mkdir(parents=True, exist_ok=True)
    return out.write_bytes(MAGIC + bytes.fromhex(sha) + said)


def made(folder: Path, before: list[Path], out: Path) -> str:
    """Writes the differences of the version in ``folder`` from those in ``before``, newest first. Says what it made."""
    end, names, jobs, seen = time.monotonic() + SECONDS, told(folder), [], set()
    files = json.loads((folder / "version.json").read_text(encoding="utf-8"))["files"]
    for back, older in enumerate(before[:VERSIONS]):
        has = held(older)
        for name, pattern in names.items():
            new = folder / "build" / name
            old, sha = has.get(pattern, (new, None))
            if sha and files[name] != sha and (name, sha) not in seen:
                seen.add((name, sha))
                jobs.append((old, sha, new, 19 if back < 3 else 12, out / "made" / f"{name}.{sha}.dcz"))
    (out / "made" / "assets").mkdir(parents=True)
    (out / "told.json").write_text(json.dumps(names, indent=1) + "\n", encoding="utf-8")
    kept = total = 0
    with ThreadPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
        for job, size in zip(jobs, pool.map(lambda job: difference(*job) if time.monotonic() < end else 0, jobs)):
            if size and total + size > BYTES:
                end, size = 0.0, job[-1].unlink() or 0
            kept, total = kept + (size > 0), total + size
    return f"{kept} differences for {len(names)} files, {total / 1e6:.1f} MB"


def main(shelf: Path, gid: str, version: str, copy: str) -> None:
    folder = shelf / gid / version if copy == "-" else Path(copy)
    if (folder / "differences" / "made").is_dir():
        return
    if not shutil.which("zstd"):
        print("no differences: this machine has no zstd")
        return
    os.nice(10)
    try:
        games = json.loads((shelf / "live.json").read_text(encoding="utf-8"))["games"]
    except FileNotFoundError:
        games = []
    before = [shelf / gid / v["version"] for g in games if g["id"] == gid for v in (g, *g["was"]) if v["version"] != version]
    began = time.monotonic()
    (shelf / ".incoming").mkdir(exist_ok=True)
    part = Path(tempfile.mkdtemp(prefix=f"{gid}-differences-", dir=shelf / ".incoming"))
    try:
        said = made(folder, before, part)
        part.chmod(0o755)
        shutil.rmtree(folder / "differences", ignore_errors=True)
        os.rename(part, folder / "differences")
        print(f"{said}, in {time.monotonic() - began:.0f} s")
    finally:
        shutil.rmtree(part, ignore_errors=True)


if __name__ == "__main__":
    main(Path(sys.argv[1]), *sys.argv[2:5])
