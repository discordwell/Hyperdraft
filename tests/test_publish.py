"""Publishing a roguelike is copying a folder and naming it (scripts/roguelike/publish.sh, published.py).

The real script runs here as it runs for the site, from a scratch repository's pins to a site on a local port; only
the published folder is on this machine instead of the host's. The builds are toys a fake build-yard.sh takes out of
the pinned commit (the real one has tests/test_build_yard.py), so what is proved is the rest: what a visitor gets
before, during and after, and that nothing half done, out of order or doubled is ever live.
"""

import base64
import hashlib
import json
import os
import re
import shutil
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import zlib
from datetime import datetime, timedelta, timezone
from pathlib import Path

import pytest
import uvicorn
from fastapi import FastAPI

from src.server.roguelike import mount_roguelikes

from roguelike_shelf import ROOT, STEPS, built, folder, published, put

# Builds what the pinned commit holds in toy/<id>/. HOLD: a file that must be there before a build ends.
FAKE_BUILD = r"""#!/bin/bash
set -euo pipefail
ref="$1"; out="$2"; id="$3"
root="$(cd "$(dirname "$0")/../.." && pwd)"
pin="$(git -C "$root" show "$ref:yard/games/$id/release.json")" || { echo "ERROR: $id has no release pin" >&2; exit 1; }
commit="$(python3 -c 'import json, sys; print(json.loads(sys.argv[1])["commit"])' "$pin")"
echo ">> $id: building"
: > "$out/../started-$id"
while [ -n "${HOLD:-}" ] && [ ! -e "$HOLD" ]; do sleep 0.05; done
mkdir -p "$out/$id/build"
git -C "$root" archive "$commit:toy/$id" | tar -x -C "$out/$id/build"
python3 -c 'import json, sys; p = json.loads(sys.argv[1]); print(json.dumps({"id": sys.argv[2], "commit": p["commit"][:8], "art": p["art"], "note": p["note"], "date": None}))' "$pin" "$id" > "$out/$id/pin.json"
"""


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True).stdout.strip()


class Main:
    """A clone of a repository whose main holds pins, as the machine that publishes has it."""

    def __init__(self, at: Path):
        self.origin, self.repo = at / "origin.git", at / "repo"
        subprocess.run(["git", "init", "-q", "--bare", "-b", "main", str(self.origin)], check=True)
        subprocess.run(["git", "init", "-q", "-b", "main", str(self.repo)], check=True)
        for key, value in [("user.email", "t@example.invalid"), ("user.name", "test"), ("commit.gpgsign", "false")]:
            git(self.repo, "config", key, value)
        git(self.repo, "remote", "add", "origin", str(self.origin))
        scripts = self.repo / "scripts" / "roguelike"
        scripts.mkdir(parents=True)
        for f in ("publish.sh", "there.sh", "published.py", "differences.py", "picture.py", "check-art.sh"):
            shutil.copy(ROOT / "scripts" / "roguelike" / f, scripts / f)
        (scripts / "build-yard.sh").write_text(FAKE_BUILD)
        (scripts / "build-yard.sh").chmod(0o755)
        (self.repo / "deploy.sh").write_text('SSH_HOST="${DEPLOY_SSH_HOST:-nowhere.invalid}"\nREMOTE_DIR="${DEPLOY_REMOTE_PATH:-/nowhere}"\nSITE_NAME="nowhere.invalid"\n')

    def pin(self, gid: str, page: str, note: str = "Early access", files: dict | None = None, art: str | None = None, **entry) -> str:
        """Commits a build of ``gid`` whose page says ``page``, and pins it on main. Returns what the build's script is called."""
        script = f"assets/index-{abs(hash((gid, page))) % 10**8:08d}.js"
        toy = self.repo / "toy" / gid
        shutil.rmtree(toy, ignore_errors=True)
        built(toy, gid, {"index.html": f'<script type="module" src="./{script}"></script>{page}', script: f"// {page}", "assets/same.webp": "a picture", "wiki/index.html": f"wiki of {page}", "wiki/ask.json": _questions(gid, page), **(files or {})}, **entry)
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-qm", f"{gid}: {page}")
        release = self.repo / "yard" / "games" / gid / "release.json"
        release.parent.mkdir(parents=True, exist_ok=True)
        release.write_text(json.dumps({"commit": git(self.repo, "rev-parse", "HEAD"), "art": art, "note": note}))
        git(self.repo, "add", "-A")
        git(self.repo, "commit", "-qm", f"pin {gid}")
        git(self.repo, "push", "-q", "origin", "main")
        return script


def _questions(gid: str, page: str) -> str:
    return json.dumps({"v": 1, "game": gid, "title": gid, "build": page, "pages": [{"id": "c:one", "kind": "card", "title": "One", "text": page}]})


class Site:
    """The site's roguelike routes over ``shelf`` on a local port, started once: nothing here can restart it."""

    def __init__(self, shelf: Path):
        app = FastAPI()
        mount_roguelikes(app, shelf)
        with socket.socket() as s:
            s.bind(("127.0.0.1", 0))
            port = s.getsockname()[1]
        # loop="asyncio": the default sets uvloop's policy for the whole process, and every later test's asyncio with it.
        self.server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error", loop="asyncio"))
        self.url = f"http://127.0.0.1:{port}"
        threading.Thread(target=self.server.run, daemon=True).start()
        while not self.server.started:
            time.sleep(0.02)

    def get(self, path: str) -> tuple[int, str]:
        try:
            with urllib.request.urlopen(f"{self.url}/roguelike/{path}", timeout=20) as r:
                return r.status, r.read().decode()
        except urllib.error.HTTPError as e:
            return e.code, ""

    def live(self) -> list[str]:
        return [g["id"] for g in json.loads(self.get("games.json")[1])["games"]]


@pytest.fixture
def main(tmp_path) -> Main:
    return Main(tmp_path)


@pytest.fixture
def shelf(tmp_path) -> Path:
    (tmp_path / "host").mkdir()
    return tmp_path / "host"


@pytest.fixture
def site(shelf):
    s = Site(shelf)
    yield s
    s.server.should_exit = True


def start(main: Main, shelf: Path, site: Site, *args: str, **env: str) -> subprocess.Popen:
    env = {**os.environ, "PUBLISH_TO": str(shelf), "PUBLISH_SITE": site.url, "TMPDIR": str(main.repo.parent), **env}
    return subprocess.Popen(["bash", str(main.repo / "scripts" / "roguelike" / "publish.sh"), *args], env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)


def publish(main: Main, shelf: Path, site: Site, *args: str, **env: str) -> tuple[int, str]:
    p = start(main, shelf, site, *args, **env)
    out = p.communicate(timeout=240)[0]
    return p.returncode, out


def test_a_new_version_is_live_and_an_open_page_goes_on(main, shelf, site):
    first = main.pin("beast", "page one")
    code, out = publish(main, shelf, site, "beast")
    assert code == 0, out
    assert "page one" in site.get("beast/")[1]

    second = main.pin("beast", "page two")
    code, out = publish(main, shelf, site, "beast")
    assert code == 0, out
    version = json.loads(site.get("games.json")[1])["games"][0]["version"]
    assert "page two" in site.get("beast/")[1] and site.get("beast/wiki/index.html")[1] == "wiki of page two"
    assert f"proved: beast {version}: 5 files byte for byte, its questions" in out
    assert re.search(rf"^beast  {version}  live since .*, before it ", out, re.M)
    # The page opened before asks for its own script.
    assert (site.get(f"beast/{first}"), site.get(f"beast/{second}")) == ((200, "// page one"), (200, "// page two"))
    # Only what changed was copied: a file both versions hold is one file on the disk.
    now, before = published.live(shelf)[0], published.live(shelf)[0]["was"][0]
    same = [published.folder(shelf, v) / "build" / "assets" / "same.webp" for v in (now, before)]
    assert same[0].samefile(same[1])


@pytest.mark.skipif(not shutil.which("zstd"), reason="the differences are made with the zstd command")
def test_the_next_version_is_there_as_a_difference_and_a_publish_never_fails_for_it(main, shelf, site, tmp_path):
    def pin(page: str, name: str) -> tuple[str, bytes]:
        text = "\n".join(f"let v{hash(i) * 2654435761 % 2**32:x} = {i * 7919 % 10007}" for i in range(4000)) + page
        main.pin("beast", page, files={name: text, f"{name}.br": zlib.compress(text.encode(), 9)})
        return name, text.encode()

    def coding(name: str, held: bytes) -> str:
        said = f":{base64.b64encode(hashlib.sha256(held).digest()).decode()}:"
        with urllib.request.urlopen(urllib.request.Request(f"{site.url}/roguelike/beast/{name}", headers={"Accept-Encoding": "br, dcb, dcz", "Available-Dictionary": said})) as r:
            return r.headers["Content-Encoding"]

    name, one = pin("page one", "assets/page-AAAAaaa1.js")
    code, out = publish(main, shelf, site, "beast")
    assert code == 0 and "0 differences of 1 scripts" in out, out
    name, two = pin("page two", "assets/page-BBBBbbb2.js")
    code, out = publish(main, shelf, site, "beast")
    assert code == 0 and "1 differences of 1 scripts" in out, out
    assert coding(name, one) == "dcz" and list((shelf / ".incoming").iterdir()) == []

    name, three = pin("page three", "assets/page-CCCCccc3.js")
    (tmp_path / "bin").mkdir()
    (tmp_path / "bin" / "zstd").write_text("#!/bin/sh\nexit 1\n")
    (tmp_path / "bin" / "zstd").chmod(0o755)
    code, out = publish(main, shelf, site, "beast", PATH=f"{tmp_path / 'bin'}:{os.environ['PATH']}")
    assert code == 0 and "WARNING: no differences" in out and "page three" in site.get("beast/")[1], out
    assert coding(name, two) == "br" and list((shelf / ".incoming").iterdir()) == []
    # Published again with a zstd that works, it gets them; switched off, none are made.
    assert publish(main, shelf, site, "beast", HYPERDRAFT_YARD_DICTIONARIES="off")[0] == 0
    assert coding(name, two) == "br"
    assert publish(main, shelf, site, "beast")[0] == 0
    assert coding(name, two) == "dcz"


def test_publishing_what_is_live_changes_nothing(main, shelf, site):
    main.pin("beast", "page one")
    assert publish(main, shelf, site, "beast")[0] == 0
    before = published.live(shelf)
    code, out = publish(main, shelf, site, "beast")
    assert code == 0 and "proved: beast" in out, out
    assert published.live(shelf) == before
    # The shelf's line under the game is the pin's: a new one needs no new build.
    release = main.repo / "yard" / "games" / "beast" / "release.json"
    release.write_text(json.dumps({**json.loads(release.read_text()), "note": "Finished"}))
    git(main.repo, "add", "-A")
    git(main.repo, "commit", "-qm", "beast is finished")
    git(main.repo, "push", "-q", "origin", "main")
    assert publish(main, shelf, site, "beast")[0] == 0
    assert json.loads(site.get("games.json")[1])["games"][0]["note"] == "Finished"


def test_all_of_them_in_the_order_they_were_first_pinned(main, shelf, site):
    main.pin("pelagic", "whale")
    main.pin("beast", "cage")
    code, out = publish(main, shelf, site, "--all")
    assert code == 0, out
    assert site.live() == ["pelagic", "beast"]
    # A game keeps its place on the shelf.
    main.pin("pelagic", "squid")
    assert publish(main, shelf, site, "pelagic")[0] == 0
    assert site.live() == ["pelagic", "beast"]


def test_back_is_the_version_before_and_back_again_the_later(main, shelf, site):
    main.pin("beast", "page one")
    assert publish(main, shelf, site, "beast")[0] == 0
    code, out = publish(main, shelf, site, "--back", "beast")
    assert code == 1 and "beast has no version before" in out
    later = main.pin("beast", "page two")
    assert publish(main, shelf, site, "beast")[0] == 0

    code, out = publish(main, shelf, site, "--back", "beast")
    assert code == 0 and "the site shows beast" in out, out
    assert "page one" in site.get("beast/")[1] and site.get("beast/wiki/index.html")[1] == "wiki of page one"
    assert site.get(f"beast/{later}")[0] == 200, "a page opened on the version that was taken back goes on"
    assert publish(main, shelf, site, "--back", "beast")[0] == 0
    assert "page two" in site.get("beast/")[1]


def test_a_game_taken_off_is_gone_and_the_others_stay(main, shelf, site):
    main.pin("beast", "cage")
    main.pin("delve", "dig")
    assert publish(main, shelf, site, "beast", "delve")[0] == 0
    assert publish(main, shelf, site, "--off", "beast")[0] == 0
    assert site.live() == ["delve"] and site.get("beast/")[0] == 404
    assert publish(main, shelf, site, "beast")[0] == 0
    assert site.live() == ["delve", "beast"]


def test_one_game_that_fails_leaves_the_others_to_go_on(main, shelf, site):
    main.pin("beast", "cage")
    main.pin("delve", "dig")
    code, out = publish(main, shelf, site, "nope", "delve", "beast")
    assert code == 1
    assert "nope has no release pin" in out and "ERROR: not published, or not proved: nope" in out
    assert site.live() == ["delve", "beast"]


# Two sessions publish at once, most days.
def test_two_publishes_at_once_both_land(main, shelf, site):
    games = ["beast", "delve", "pelagic", "last-train"]
    for g in games:
        main.pin(g, f"{g} one")
    ps = [start(main, shelf, site, g) for g in games]
    outs = [(p.communicate(timeout=240)[0], p.returncode) for p in ps]
    assert all(code == 0 for _, code in outs), outs
    assert sorted(site.live()) == sorted(games)
    for g in games:
        assert f"{g} one" in site.get(f"{g}/")[1]
    assert list((shelf / ".incoming").iterdir()) == []


def test_a_publish_waits_for_the_one_that_is_naming_its_own(shelf):
    copy = shelf / ".incoming" / "copy"
    said = published.described(built(copy / "build", "beast"), {"id": "beast", "commit": "aaaaaaaa"})
    published.write(copy / "version.json", said)
    with published.locked(shelf):
        waiting = subprocess.Popen([sys.executable, str(STEPS), "take", str(shelf), "beast", said["row"]["version"], str(copy)])
        with pytest.raises(subprocess.TimeoutExpired):
            waiting.wait(timeout=3)
        assert published.live(shelf) == []
    assert waiting.wait(timeout=60) == 0
    assert [g["id"] for g in published.live(shelf)] == ["beast"]


def test_two_publishes_of_one_version_at_once_are_one(main, shelf, site):
    main.pin("beast", "page one")
    ps = [start(main, shelf, site, "beast") for _ in range(3)]
    outs = [(p.communicate(timeout=240)[0], p.returncode) for p in ps]
    assert all(code == 0 for _, code in outs), outs
    game, = published.live(shelf)
    assert game["was"] == [] and "page one" in site.get("beast/")[1]


# A build takes minutes. A publish that began with an older pin must not end over the later one.
def test_a_publish_overtaken_by_a_later_pin_does_not_take_the_site_back(main, shelf, site, tmp_path):
    script = main.repo / "scripts" / "roguelike" / "publish.sh"
    script.write_text(script.read_text().replace("-gt 20 ]", "-gt -1 ]"))
    main.pin("beast", "page one")
    slow = start(main, shelf, site, "beast", HOLD=str(tmp_path / "go"))
    while not (tmp_path / "started-beast").exists():
        time.sleep(0.05)
    main.pin("beast", "page two")
    assert publish(main, shelf, site, "beast")[0] == 0
    (tmp_path / "go").touch()
    out = slow.communicate(timeout=240)[0]
    assert slow.returncode == 1 and "main's pin of beast moved while this was on its way: nothing was switched" in out, out
    assert "page two" in site.get("beast/")[1]


def test_a_copy_cut_short_is_never_live(main, shelf, site, tmp_path):
    main.pin("beast", "page one")
    assert publish(main, shelf, site, "beast")[0] == 0
    main.pin("beast", "page two")
    # An rsync that copies, loses the page's last bytes, and says all went well: the worst a line can do.
    fake = tmp_path / "bin"
    fake.mkdir()
    (fake / "rsync").write_text(f'#!/bin/bash\n{shutil.which("rsync")} "$@"\nto="${{@: -1}}"\nprintf cut > "$to/build/index.html.x" && mv "$to/build/index.html.x" "$to/build/index.html"\n')
    (fake / "rsync").chmod(0o755)
    code, out = publish(main, shelf, site, "beast", PATH=f"{fake}:{os.environ['PATH']}")
    assert code == 1 and "is not whole: 1 files differ, index.html first" in out, out
    assert "page one" in site.get("beast/")[1]
    # And one that stops half way, as a closed lid does.
    (fake / "rsync").write_text('#!/bin/bash\nto="${@: -1}"\nmkdir -p "$to/build"; echo half > "$to/build/index.html"\nexit 12\n')
    code, out = publish(main, shelf, site, "beast", PATH=f"{fake}:{os.environ['PATH']}")
    assert code == 1 and "page one" in site.get("beast/")[1], out
    # What it left is in the way of nothing.
    assert publish(main, shelf, site, "beast")[0] == 0
    assert "page two" in site.get("beast/")[1]


# The host is another machine: every step goes through ssh, and the copy through rsync's own.
FAKE_SSH = r"""#!/bin/bash
echo "$*" >> "$SSH_CALLS"
while [ "${1#-}" != "$1" ]; do [ "$1" != -O ] || exit 0; shift 2; done
shift
exec sh -c "$*"
"""


@pytest.fixture
def host(tmp_path) -> dict[str, str]:
    """The settings of a publish to another machine, which is the folder tmp_path/there behind a stand-in ssh."""
    fake = tmp_path / "ssh-bin"
    fake.mkdir()
    (fake / "ssh").write_text(FAKE_SSH)
    (fake / "ssh").chmod(0o755)
    (tmp_path / "there").mkdir()
    return {"PATH": f"{fake}:{os.environ['PATH']}", "SSH_CALLS": str(tmp_path / "ssh-calls"), "PUBLISH_TO": f"a-host.invalid:{tmp_path}/host", "DEPLOY_REMOTE_PATH": str(tmp_path / "there")}


def test_the_same_publish_over_ssh(main, shelf, site, host, tmp_path):
    main.pin("beast", "page one", note="It's \"early\" $HOME")
    code, out = publish(main, shelf, site, "beast", **host)
    assert code == 0, out
    main.pin("beast", "page two")
    code, out = publish(main, shelf, site, "beast", **host)
    assert code == 0, out
    assert "page two" in site.get("beast/")[1]
    assert publish(main, shelf, site, "--back", "beast", **host)[0] == 0
    assert "page one" in site.get("beast/")[1]
    assert json.loads(site.get("games.json")[1])["games"][0]["note"] == "It's \"early\" $HOME"
    calls = (tmp_path / "ssh-calls").read_text()
    assert "rsync --server" in calls and calls.count("a-host.invalid") == len(calls.splitlines())


# The first game's client reads its pictures from the host's art-runs: live before they are there, it draws them in code.
def test_pictures_a_client_reads_are_on_the_host_before_it_is_live(main, shelf, site, host, tmp_path):
    art = "art-runs/yard-noir/final/B"
    for name in ("hook.webp", "knot.webp"):
        path = main.repo / art / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(name)
    main.pin("noir", "page one", files={"art/B/status.json": "{}"}, art=art, artStyle="B")
    code, out = publish(main, shelf, site, "noir", **host)
    assert code == 1 and "missing (0 of 2 files)" in out, out
    assert site.live() == []
    # With a seed that works (the real one reads Git LFS), it is run for this folder and the publish goes on.
    (main.repo / "Makefile").write_text("seed-yard-art:\n\tmkdir -p $(REMOTE_DIR)/$(YARD_ART_DIRS)\n\tgit archive $(YARD_ART_REF) -- $(YARD_ART_DIRS) | tar -x -C $(REMOTE_DIR)\n")
    code, out = publish(main, shelf, site, "noir", **host)
    assert code == 0 and "2 of 2 files" in out, out
    assert (tmp_path / "there" / art / "knot.webp").read_text() == "knot.webp" and site.live() == ["noir"]


def test_a_site_that_does_not_show_it_is_not_called_published(main, shelf, site, tmp_path):
    main.pin("beast", "page one")
    (tmp_path / "other").mkdir()
    code, out = publish(main, tmp_path / "other", site, "beast")
    assert code == 1 and "the site does not list beast" in out, out


def test_without_main_nothing_is_published(main, shelf, site):
    main.pin("beast", "page one")
    shutil.move(main.origin, main.origin.with_suffix(".gone"))
    code, out = publish(main, shelf, site, "beast")
    assert code == 1 and "main could not be fetched, so its pins are not known" in out
    assert site.live() == []


def test_a_host_with_no_published_folder_is_told_how_to_make_it(main, shelf, site, tmp_path):
    main.pin("beast", "page one")
    code, out = publish(main, tmp_path / "nothing", site, "beast")
    assert code == 1 and "first-switch.sh" in out
    assert not (tmp_path / "nothing").exists()


# The steps themselves, on the folder.


def steps(*args) -> subprocess.CompletedProcess:
    """As they run on the host: published.py on python3's standard input."""
    return subprocess.run([sys.executable, "-", *map(str, args)], stdin=STEPS.open(), capture_output=True, text=True, timeout=60)


def test_versions_stay_a_week_and_the_one_before_for_good(shelf):
    for n in range(4):
        put(shelf, "beast", {"index.html": f"page {n}"})
    game, = published.live(shelf)
    assert len(game["was"]) == 3
    long_ago = (datetime.now(timezone.utc) - timedelta(days=8)).isoformat()
    published.write(shelf / "live.json", {"games": [{**game, "was": [{**w, "until": long_ago} for w in game["was"]]}]})
    put(shelf, "delve")
    beast = published.live(shelf)[0]
    assert [w["version"] for w in beast["was"]] == [game["was"][0]["version"]]
    assert sorted(p.name for p in (shelf / "beast").iterdir()) == sorted([beast["version"], beast["was"][0]["version"]])
    assert steps("back", shelf, "beast").returncode == 0


@pytest.mark.parametrize("entry, why", [
    ({"saveKey": "yard.alpha.save"}, "alpha and beta share one save key (yard.alpha.save)"),
    ({"storage": "yard.alpha."}, "alpha and beta share one storage prefix (yard.alpha.)"),
    ({"formerly": ["old-alpha"]}, "beta was formerly old-alpha, and alpha was too"),
])
# localStorage is the whole site's: the second game would overwrite the first's save, settings, runs or queue.
def test_refuses_a_game_that_would_take_anothers_saves_or_address(shelf, entry, why):
    put(shelf, "alpha", formerly=["old-alpha"])
    with pytest.raises(published.Refused, match=re.escape(why)):
        put(shelf, "beta", **entry)
    with pytest.raises(published.Refused, match="alpha was formerly old-alpha"):
        put(shelf, "old-alpha")
    assert [g["id"] for g in published.live(shelf)] == ["alpha"]
    assert list((shelf / ".incoming").iterdir()) == []


def test_refuses_a_run_log_format_the_sites_service_does_not_read(shelf, tmp_path):
    service = tmp_path / "service.json"
    service.write_text('{"runlogFormat": [1]}')
    version = put(shelf, "beast", runlogFormat=2)
    r = steps("take", shelf, "beast", version, "-", service)
    assert r.returncode == 1 and "beast sends run log format 2; the site's run log service reads [1]: deploy the site first" in r.stderr
    service.write_text('{"runlogFormat": [1, 2]}')
    assert steps("take", shelf, "beast", version, "-", service).returncode == 0


# Regression (site check, 2026-12-08): a game whose own shelf:build ended well without its page was listed, and its
# row's Play opened a blank page.
def test_refuses_a_build_with_no_page_or_another_games(tmp_path):
    pin = {"id": "beast", "commit": "aaaaaaaa", "art": None}
    build = built(tmp_path / "a", "beast")
    (build / "index.html").unlink()
    with pytest.raises(published.Refused, match="beast's build has no page"):
        published.described(build, pin)
    with pytest.raises(published.Refused, match="beast's build names itself delve"):
        published.described(built(tmp_path / "b", "delve"), pin)
    with pytest.raises(published.Refused, match="a folder under art-runs/, or null"):
        published.described(built(tmp_path / "c", "beast"), {**pin, "art": "art-runs/../etc"})


# The art folder is named only for a client that reads it: every other build carries its pictures, and its publish must
# not wait for a folder nobody opens.
def test_a_row_names_art_only_for_a_client_that_reads_it(shelf):
    put(shelf, "beast", artStyle="gloss", art="art-runs/yard-beast/final/gloss")
    put(shelf, "noir", {"art/B/status.json": "{}"}, artStyle="B", art="art-runs/yard-noir/final/B")
    assert [g["art"] for g in published.live(shelf)] == [None, {"folder": "art-runs/yard-noir/final/B", "style": "B"}]


# The first switch: the builds the image holds become the published folder's first versions.


def image(at: Path, *games: str, commit: str = "aaaaaaaa", say: str = "") -> Path:
    """/app/roguelike as an image of before 2026-12-22 held it."""
    for g in games:
        built(at / g, g, {"index.html": f"{g}{say}"})
    row = lambda g: {**json.loads((at / g / "entry.json").read_text()), "wiki": False, "art": None, "commit": commit, "note": "Early access", "date": None}
    (at / "games.json").write_text(json.dumps({"games": [row(g) for g in games]}))
    return at


def test_adopting_the_images_builds_keeps_every_game_its_page_and_its_place(shelf, site, tmp_path):
    old = image(tmp_path / "image", "pelagic", "beast", "delve")
    r = steps("adopt", shelf, old)
    assert r.returncode == 0, r.stderr
    assert site.live() == ["pelagic", "beast", "delve"]
    assert [site.get(f"{g}/")[1] for g in site.live()] == ["pelagic", "beast", "delve"]
    before = published.live(shelf)
    assert steps("adopt", shelf, old).returncode == 0
    assert published.live(shelf) == before
    # Again, after another deploy of the old kind moved one game: that one alone moves.
    listed = json.loads((image(old, "beast", say=" two") / "games.json").read_text())["games"]
    image(tmp_path / "image", "pelagic", "delve")
    rows = json.loads((old / "games.json").read_text())["games"]
    (old / "games.json").write_text(json.dumps({"games": [rows[0], {**listed[0], "commit": "bbbbbbbb"}, rows[1]]}))
    assert steps("adopt", shelf, old).returncode == 0
    assert [site.get(f"{g}/")[1] for g in site.live()] == ["pelagic", "beast two", "delve"]
    assert [len(g["was"]) for g in published.live(shelf)] == [0, 1, 0]


def test_ready_only_when_the_folder_has_every_game_the_site_shows(shelf, tmp_path):
    (tmp_path / "shown").mkdir()
    shown = Site(tmp_path / "shown")
    try:
        assert "no game is published" in steps("ready", shelf, shown.url).stderr
        put(shelf, "beast", commit="aaaaaaaa")
        put(tmp_path / "shown", "beast", commit="aaaaaaaa")
        r = steps("ready", shelf, shown.url)
        assert (r.returncode, r.stdout) == (0, "beast\n")
        # Another session deployed the old way since: the folder would take the site back.
        put(tmp_path / "shown", "beast", commit="bbbbbbbb")
        r = steps("ready", shelf, shown.url)
        assert r.returncode == 1 and "the site shows beast at bbbbbbbb, and the published folder has aaaaaaaa" in r.stderr
        put(shelf, "beast", {"index.html": "two"}, commit="bbbbbbbb")
        put(tmp_path / "shown", "delve")
        assert "the site shows delve at aaaaaaaa, and the published folder has none" in steps("ready", shelf, shown.url).stderr
    finally:
        shown.server.should_exit = True
    # A site that is down is no reason to keep it down; a version whose files are gone is.
    r = steps("ready", shelf, "http://127.0.0.1:9")
    assert (r.returncode, r.stdout) == (0, "beast\n") and "the site does not answer now" in r.stderr
    shutil.rmtree(folder(shelf, "beast"))
    assert "holds no page" in steps("ready", shelf, "http://127.0.0.1:9").stderr


# The front page's picture of a game (picture.py). The one that takes it is a toy; the real one is scripts/shelf/shoot.mjs.
SHOOT = """import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
const [, , , build, , out, id] = process.argv;
appendFileSync(`${out}/../shots`, `${id}\\n`);
const page = readFileSync(`${build}/index.html`, 'utf8');
if (page.includes('hangs')) await new Promise((ok) => setTimeout(ok, 60000));
if (page.includes('breaks')) { console.log(`${id}: Error: no moment called fight any more`); process.exit(1); }
const webp = (what) => `RIFF1234WEBP${what} of ${page}`;
writeFileSync(`${out}/shelf.webp`, webp('large'));
writeFileSync(`${out}/shelf-small.webp`, webp('small'));
writeFileSync(`${out}/faint.txt`, 'data:image/webp;base64,AAAA');
"""


def _photographer(main: Main) -> Path:
    shoot = main.repo / "scripts" / "shelf" / "shoot.mjs"
    shoot.parent.mkdir(parents=True)
    shoot.write_text(SHOOT)
    return main.repo.parent / "shots"


def _shown(site: Site) -> str:
    row = json.loads(site.get("games.json")[1])["games"][0]
    return site.get(f"beast/{row['picture']['src']}")[1] if "picture" in row else ""


def test_a_game_brings_a_picture_of_the_build_that_goes_up_and_goes_back_with_it(main, shelf, site):
    _photographer(main)
    for page in ("page one", "page two"):
        main.pin("beast", page)
        code, out = publish(main, shelf, site, "beast")
        assert code == 0 and "picture: taken of this build" in out, out
        assert _shown(site).startswith("RIFF") and _shown(site).endswith(page)
    code, out = publish(main, shelf, site, "--back", "beast")
    assert code == 0, out
    assert _shown(site).endswith("page one")


@pytest.mark.parametrize("page, why", [("page two breaks", "no moment called fight any more"), ("page two hangs", "none after 2 s")])
def test_a_picture_that_cannot_be_taken_holds_no_publish_up(main, shelf, site, page, why):
    _photographer(main)
    main.pin("beast", page)
    code, out = publish(main, shelf, site, "beast", PUBLISH_PICTURE_LIMIT="2")
    assert code == 0 and why in out, out
    assert page in site.get("beast/")[1] and _shown(site) == ""
    main.pin("beast", "page one")
    assert publish(main, shelf, site, "beast")[0] == 0
    main.pin("beast", page, note="again")
    code, out = publish(main, shelf, site, "beast", PUBLISH_PICTURE_LIMIT="2")
    assert code == 0 and "the version before lends its own" in out, out
    assert page in site.get("beast/")[1] and _shown(site).endswith("page one")


def test_a_build_is_photographed_once_unless_its_picture_was_lent(main, tmp_path):
    shots = _photographer(main)
    build = built(tmp_path / "kept", "beast", {"index.html": "a page"})
    take = lambda: subprocess.run([sys.executable, str(main.repo / "scripts" / "roguelike" / "picture.py"), str(build), "beast", "none"], env={**os.environ, "TMPDIR": str(tmp_path)}, check=True, capture_output=True, text=True).stdout  # noqa: E731
    assert "taken of this build" in take()
    assert "the one this build has" in take()
    assert shots.read_text().splitlines() == ["beast"]
    said = json.loads((build / "picture.json").read_text())
    (build / "picture.json").write_text(json.dumps({**said, "lent": True}))
    assert "taken of this build" in take()
    assert len(list((build / "assets").glob("shelf-*.webp"))) == 2


def test_a_build_without_a_picture_keeps_the_version_name_it_had(tmp_path):
    build = built(tmp_path / "build", "beast")
    pin = {"id": "beast", "commit": "aaaaaaaa"}
    said = published.described(build, pin)
    assert "picture" not in said["row"]
    (build / "picture.json").write_text(json.dumps({"src": "assets/../index.html", "small": "index.html", "faint": "data:image/webp;base64,AAAA"}))
    assert "picture" not in published.described(build, pin)["row"]
