"""The one switch from roguelikes in the image to the published folder (scripts/roguelike/first-switch.sh).

The host is a folder here and docker a stand-in that holds the running container's files and its images' names. What is
proved: every game the old site shows is in the folder as the container holds it, the deploy's own check passes after
it and not before, a second run is harmless, one made after another old deploy catches up, and the undo starts the
images from before.
"""

import json
import os
import subprocess
from pathlib import Path

import pytest

from roguelike_shelf import ROOT, built, folder, published

# `cp` and `exec test -f` read $FAKE/container; `tag` and `inspect` keep $FAKE/images, a line an image: "<name>:<tag> <id>".
FAKE_DOCKER = r"""#!/bin/bash
set -e
echo "$*" >> "$FAKE/calls"
id() { awk -v n="$1" '$1 == n { v = $2 } END { print v }' "$FAKE/images"; }
case "$1" in
  exec) [ ! -e "$FAKE/down" ] && { [ "$3" = true ] || test -f "$FAKE/container$5"; } ;;
  cp) cp -R "$FAKE/container${2#*:}" "$3" ;;
  inspect) name="${4%-1}"; case "$3" in *Config.Image*) echo "$name" ;; *) id "$name:latest" ;; esac ;;
  tag) from="$(id "$2")"; echo "$3 ${from:-$2}" >> "$FAKE/images" ;;
  compose) : ;;
esac
"""


@pytest.fixture
def host(tmp_path) -> dict:
    container = tmp_path / "container" / "app" / "roguelike"
    _image(container, "pelagic", "beast")
    (tmp_path / "images").write_text("hyperdraft-hyperdraft:latest old1\nhyperdraft-runlog:latest old2\n")
    fake = tmp_path / "bin"
    fake.mkdir()
    (fake / "docker").write_text(FAKE_DOCKER)
    # The undo asks the host whether the site answers.
    (fake / "curl").write_text("#!/bin/sh\nexit 0\n")
    for f in fake.iterdir():
        f.chmod(0o755)
    return {"FAKE": str(tmp_path), "PATH": f"{fake}:{os.environ['PATH']}", "PUBLISH_TO": str(tmp_path / "host" / "storage" / "roguelike"), "PUBLISH_LOCAL_SITE": "http://127.0.0.1:9", "TMPDIR": str(tmp_path)}


def _image(at: Path, *games: str, commit: str = "aaaaaaaa", say: str = "") -> None:
    rows = []
    for g in games:
        build = built(at / g, g, {"index.html": f"{g}{say}"})
        rows.append({**json.loads((build / "entry.json").read_text()), "wiki": False, "art": None, "commit": commit, "note": None, "date": None})
    (at / "games.json").write_text(json.dumps({"games": rows}))


def switch(host: dict, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["bash", str(ROOT / "scripts" / "roguelike" / "first-switch.sh"), *args], env={**os.environ, **host}, capture_output=True, text=True, timeout=120)


def ready(host: dict) -> int:
    return subprocess.run(["python3", str(ROOT / "scripts" / "roguelike" / "published.py"), "ready", host["PUBLISH_TO"], "http://127.0.0.1:9"], capture_output=True).returncode


def test_every_game_of_the_running_site_goes_over_and_the_undo_goes_back(host, tmp_path):
    shelf = Path(host["PUBLISH_TO"])
    assert ready(host) == 1, "a deploy before the switch must stop"
    r = switch(host)
    assert r.returncode == 0, r.stdout + r.stderr
    assert ready(host) == 0
    assert [g["id"] for g in published.live(shelf)] == ["pelagic", "beast"]
    assert (folder(shelf, "beast") / "index.html").read_text() == "beast"
    assert list((shelf / ".incoming").iterdir()) == []
    assert not any(call.startswith("compose") for call in (tmp_path / "calls").read_text().splitlines()), "the switch restarts nothing"

    # Again: nothing changes. After another old deploy moved one game: that one alone does.
    before = published.live(shelf)
    assert switch(host).returncode == 0 and published.live(shelf) == before
    _image(tmp_path / "container" / "app" / "roguelike", "pelagic", "beast", commit="bbbbbbbb", say=" two")
    assert switch(host).returncode == 0
    assert (folder(shelf, "beast") / "index.html").read_text() == "beast two"

    # The new images run, and are taken back.
    with (tmp_path / "images").open("a") as f:
        f.write("hyperdraft-hyperdraft:latest new1\nhyperdraft-runlog:latest new2\n")
    r = switch(host, "--undo")
    assert r.returncode == 0, r.stdout + r.stderr
    held = dict(line.split() for line in (tmp_path / "images").read_text().splitlines())
    assert (held["hyperdraft-hyperdraft:latest"], held["hyperdraft-runlog:latest"]) == ("old1", "old2")
    assert (tmp_path / "calls").read_text().splitlines()[-1].endswith("-p hyperdraft up -d --no-build")


def test_a_site_that_is_down_is_not_taken_for_a_switched_one(host, tmp_path):
    (tmp_path / "down").touch()
    r = switch(host)
    assert r.returncode == 1 and "the site's container does not run" in r.stderr


# Once the new images run, their container holds no games: a second switch would tag those images as the ones from
# before, and the undo would go nowhere.
def test_after_the_new_deploy_the_switch_does_nothing(host, tmp_path):
    assert switch(host).returncode == 0
    (tmp_path / "container" / "app" / "roguelike" / "games.json").unlink()
    images = (tmp_path / "images").read_text()
    r = switch(host)
    assert r.returncode == 0 and "it was switched already" in r.stdout
    assert (tmp_path / "images").read_text() == images
