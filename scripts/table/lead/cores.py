"""The rules of this tree compiled as the image has them (scripts/compile_cores.py), laid into a folder.

    python scripts/table/lead/cores.py OUT

Each game's compiled files are kept in HANDS/cores (HANDS: ~/hands) under what is in its sources, so that a mend compiles one game anew.
The first run puts the image's mypy into HANDS/mypyc; a C compiler has to be there. A game that does not compile is named, and the exit is 1.
"""
from __future__ import annotations

import hashlib
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

TREE = Path(__file__).resolve().parents[3]
HANDS = Path(os.environ.get("HANDS") or Path.home() / "hands")
sys.path.insert(0, str(TREE / "scripts"))
from compile_cores import CORES  # noqa: E402


def tools() -> Path:
    """Where mypy and mypyc lie, in the version the Dockerfile names."""
    wanted = re.search(r"mypy==[\d.]+", (TREE / "Dockerfile").read_text())[0]
    place = HANDS / "mypyc" / wanted.partition("==")[2]
    if not (place / "bin/mypyc").exists():
        subprocess.run([sys.executable, "-m", "venv", str(place)], check=True)
        subprocess.run([str(place / "bin/pip"), "-q", "install", wanted, "setuptools"], check=True)
    return place / "bin"


def main(out: Path) -> int:
    path = f"{tools()}:{os.environ['PATH']}"
    cache = HANDS / "cores"
    cache.mkdir(parents=True, exist_ok=True)
    out.mkdir(parents=True, exist_ok=True)

    def one(game: str) -> str:
        sources = b"".join((TREE / module).read_bytes() for module in CORES[game])
        kept, said = cache / f"{game}-{hashlib.sha256(sources).hexdigest()[:16]}", "kept"
        if not kept.exists():
            making = cache / f"{game}-making-{os.getpid()}"
            making.mkdir()
            ran = subprocess.run([sys.executable, "scripts/compile_cores.py", str(making), game], cwd=TREE, env={**os.environ, "PATH": path}, capture_output=True, text=True)
            if not any(making.rglob("*.so")):  # it says so itself, and ends well all the same
                shutil.rmtree(making)
                return f"{game}: NOT COMPILED, it would run as plain Python\n{(ran.stdout + ran.stderr)[-1200:]}"
            try:
                making.rename(kept)
            except OSError:  # another run has just laid the same there
                shutil.rmtree(making)
            said = "compiled"
        shutil.copytree(kept, out, dirs_exist_ok=True)
        return f"{game}: {said}"

    with ThreadPoolExecutor(min(4, os.cpu_count() or 1)) as pool:
        said = list(pool.map(one, CORES))
    print(*said, sep="\n")
    return any("NOT COMPILED" in line for line in said)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.exit(main(Path(sys.argv[1]).resolve()))
