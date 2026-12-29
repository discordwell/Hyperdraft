"""A release pin names the art its pinned build was made with.

The site serves each game's pictures from the finals folder its release pin
names (yard/games/<id>/release.json "art"; docker-compose.prod.yml mounts the
host's art-runs, `make seed-yard-art` and publish.sh read the same
pins through scripts/roguelike/pinned-art.sh). The first game's client ships
as real every picture its catalog names that its live finals folder
(`<art.run>/final/<art.style>`, art-runs/yard-noir/final/B) holds at the
pinned commit (packages/client/scripts/sync-art.ts). A frozen folder that
lacks one of those draws it in code; one that holds an older painting under
the same name shows the old picture beside the build's new words. Every pin
whose client keeps such a catalog is checked; the games are found from their
pins, so renaming one changes nothing here.

Regression (Her Mark stage 1's look, 2026-12-08, defect 1): the play copy
served final/B-frozen-acts, frozen before art top-up 6, so Her Mark's words
would have stood over the old hook's pictures (the doorstep's coin-sized knot)
and its new pictures would have been drawn in code. Measured then: the build
ships 498 pictures; B-frozen-story3 holds all 498 byte for byte, B-frozen-acts
lacks 78 and differs on 37.
"""

import json
import re
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
pytestmark = pytest.mark.skipif(not (ROOT / "yard" / "games").is_dir(), reason="a checkout without yard/ holds no pin")
CATALOG = "src/shared/assets/catalog.gen.ts"
IMAGE = re.compile(r"^(.*)\.(png|webp)$")


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", str(ROOT), *args], check=True, capture_output=True, text=True).stdout


def blobs(ref: str, folder: str) -> dict[str, str]:
    """File name to blob id for every file directly in `folder` at `ref` (an LFS file's blob is its pointer)."""
    out = {}
    for line in git("ls-tree", ref, "--", f"{folder}/").splitlines():
        meta, path = line.split("\t")
        out[path.rsplit("/", 1)[1]] = meta.split()[2]
    return out


def pins() -> list[tuple[str, dict, dict]]:
    """Each pinned game with art whose pinned client keeps an art catalog: (id, its pin, its manifest at the pinned commit)."""
    found = []
    for path in sorted((ROOT / "yard" / "games").glob("*/release.json")):
        p = json.loads(path.read_text())
        m = json.loads(git("show", f"{p['commit']}:yard/games/{path.parent.name}/game.json"))
        has = git("ls-tree", "--name-only", p["commit"], "--", f"{m.get('client', '')}/{CATALOG}").strip()
        if p.get("art") and m.get("art") and has:
            found.append((path.parent.name, p, m))
    return found


def shipped(commit: str, m: dict) -> dict[str, str]:
    """The pictures the pinned build ships as real, by file name: sync-art.ts's choice from the live folder at `commit`."""
    live_folder = f"{m['art']['run']}/final/{m['art']['style']}"
    rows = [json.loads(line.strip().rstrip(",")) for line in git("show", f"{commit}:{m['client']}/{CATALOG}").splitlines() if line.strip().startswith('{"key"')]
    manifest = json.loads(git("show", f"{commit}:{live_folder}/manifest.json"))
    drawn = {r["file"].split(".")[1] for r in rows if r["kind"] == "char"}
    poses = {f"char.{c}.{p}" for c in drawn for p in manifest["characters"].get(c, {}).get("poses", [])}
    wanted = {r["file"] for r in rows} | poses
    live = blobs(commit, live_folder)
    real: dict[str, str] = {}
    for name in sorted(live, key=lambda f: (not f.endswith(".webp"), f)):
        m = IMAGE.match(name)
        if m and m.group(1) in wanted and m.group(1) not in real:
            real[m.group(1)] = name
    return {name: live[name] for name in [*real.values(), "manifest.json"]}


def gaps(commit: str, m: dict, folder: str, held: dict[str, str] | None = None) -> tuple[list[str], list[str]]:
    """The build's pictures the folder on main lacks, and those it holds as another painting than the pinned commit's own copy of that folder.

    A frozen folder may be the live one at the sizes the screens draw, so its bytes are held against the same folder in the
    pinned commit, and against the live folder only where that commit has none. `held` stands in for what main holds.
    Regression (Harrow, 2026-12-29): 139 pictures of B-frozen-pool on main were older than the build that was live.
    """
    held = blobs("HEAD", folder) if held is None else held
    own = blobs(commit, folder)
    want = {name: own.get(name, blob) for name, blob in shipped(commit, m).items()}
    return sorted(f for f in want if f not in held), sorted(f for f, b in want.items() if f in held and held[f] != b)


def test_each_pin_names_a_folder_that_holds_every_picture_its_build_ships():
    found = pins()
    assert found, "no pinned game with an art catalog: the first game's pin or its client moved"
    for gid, p, m in found:
        assert len(shipped(p["commit"], m)) > 1, f"{gid}: the pinned build ships no picture: the catalog was not read"
        missing, other = gaps(p["commit"], m, p["art"])
        assert missing == [], f"{gid}: {p['art']} lacks pictures the pinned build ships: {missing[:10]}"
        assert other == [], f"{gid}: {p['art']} holds another painting under these names: {other[:10]}"


def test_the_check_catches_a_freeze_older_than_the_build():
    gid, p, m = pins()[0]
    missing, other = gaps(p["commit"], m, p["art"], held=blobs("HEAD", "art-runs/yard-noir/final/B-frozen-acts"))
    assert "manifest.json" in other
    assert len(missing) > 0 and len(other) > 0
