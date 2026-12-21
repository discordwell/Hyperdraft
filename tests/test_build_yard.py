"""The shelf is built from release pins (scripts/roguelike/build-yard.sh; docs/yard/site/DESIGN.md 3.3).

On a scratch repository holding the real build script and list assembler, and a toy
yard workspace whose `shelf:build` and `runlog:bundle` stand in for the real ones:
every game with a pin is built from its pinned commit (and names that commit), a game
without a pin or a client is left off, the list is in the order the pins were first
committed, and the build refuses a game whose build wrote no page, two games with one
save key, an id another game was formerly served under, and a pin naming a commit the
repository does not hold.
"""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]

pytestmark = pytest.mark.skipif(shutil.which("pnpm") is None or shutil.which("node") is None, reason="needs node and pnpm")

FAKE_SHELF = r"""
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
const { values } = parseArgs({ args: process.argv.slice(2), options: { game: { type: "string" }, out: { type: "string" } } });
const m = JSON.parse(readFileSync(join("games", values.game, "game.json"), "utf8"));
if (m.client === undefined) { console.error(`${values.game} has no client`); process.exit(1); }
mkdirSync(values.out, { recursive: true });
if (!m.toyNoPage) writeFileSync(join(values.out, "index.html"), `<p>${m.title} ${process.env.VITE_YARD_COMMIT} ${process.env.VITE_YARD_RUNLOG}</p>`);
writeFileSync(join(values.out, "made.txt"), crypto.randomUUID());
if (m.toyWiki) { mkdirSync(join(values.out, "wiki"), { recursive: true }); writeFileSync(join(values.out, "wiki", "index.html"), "wiki"); }
writeFileSync(join(values.out, "entry.json"), JSON.stringify({
  id: m.id, game: m.id, title: m.title, hook: m.hook ?? null, formerly: m.formerly ?? [], cover: null,
  difficulties: ["regular", "hard"], artStyle: "B", screen: { width: 615, height: 461 },
  contentHash: `h-${m.id}`, saveKey: m.toySaveKey, runlogFormat: 1, ...(m.toyStorage ? { storage: m.toyStorage } : {}),
}));
"""

FAKE_BUNDLE = r"""
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const out = process.argv[process.argv.indexOf("--out") + 1];
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "server.mjs"), "// the run log service\n");
writeFileSync(join(out, "service.json"), JSON.stringify({ runlogFormat: [1] }));
"""

LOCK = "lockfileVersion: '9.0'\n\nsettings:\n  autoInstallPeers: true\n  excludeLinksFromLockfile: false\n\nimporters:\n\n  .: {}\n"


def git(repo: Path, *args: str) -> str:
    return subprocess.run(["git", "-C", str(repo), *args], check=True, capture_output=True, text=True).stdout.strip()


def put(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text)


def manifest(repo: Path, gid: str, **fields) -> None:
    put(repo / "yard" / "games" / gid / "game.json", json.dumps({"id": gid, "title": gid.title(), **fields}))


def pin(repo: Path, gid: str, commit: str, art: str | None = None) -> None:
    put(repo / "yard" / "games" / gid / "release.json", json.dumps({"commit": commit, "art": art, "note": f"{gid} note"}))
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", f"pin {gid}")


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    repo = tmp_path / "repo"
    for f in ("build-yard.sh", "games-json.mjs", "yard-beds-built.mjs"):
        put(repo / "scripts" / "roguelike" / f, (ROOT / "scripts" / "roguelike" / f).read_text())
    yard = repo / "yard"
    put(yard / "package.json", json.dumps({"name": "yard", "private": True, "type": "module", "scripts": {"shelf:build": "node shelf.mjs", "runlog:bundle": "node bundle.mjs"}}))
    put(yard / "pnpm-lock.yaml", LOCK)
    put(yard / "shelf.mjs", FAKE_SHELF)
    put(yard / "bundle.mjs", FAKE_BUNDLE)
    put(repo / "docs" / "yard" / "README.md", "docs\n")
    manifest(repo, "alpha", client="yard/games/alpha/client", toySaveKey="yard.alpha.save", toyWiki=True)
    manifest(repo, "beta", client="yard/games/beta/client", formerly=["old-beta"], toySaveKey="yard.beta.save")
    manifest(repo, "gamma", toySaveKey="yard.gamma.save")
    subprocess.run(["git", "init", "-q", str(repo)], check=True)
    git(repo, "config", "user.email", "t@example.invalid")
    git(repo, "config", "user.name", "test")
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", "games")
    return repo


def build(repo: Path, out: Path, **more: str) -> subprocess.CompletedProcess:
    env = {**more, "PATH": subprocess.os.environ["PATH"], "HOME": subprocess.os.environ.get("HOME", "/tmp"), "YARD_AUDIO_CACHE": str(out.parent / "audio-cache")}
    return subprocess.run(["bash", str(repo / "scripts" / "roguelike" / "build-yard.sh"), "HEAD", str(out)], cwd=repo, env=env, capture_output=True, text=True, timeout=300)


def test_every_pinned_game_is_built_from_its_commit_in_the_order_pinned(repo, tmp_path):
    built = git(repo, "rev-parse", "--short=8", "HEAD")
    pin(repo, "beta", built)
    pin(repo, "alpha", built, art="art-runs/yard-alpha/final/A")
    # A later change to a game is not what the site serves: only its pin moves it.
    manifest(repo, "beta", client="yard/games/beta/client", formerly=["old-beta"], toySaveKey="yard.beta.save", title="Beta Unfinished")
    git(repo, "commit", "-qam", "beta's unfinished head")

    out = tmp_path / "out"
    r = build(repo, out)
    assert r.returncode == 0, r.stderr + r.stdout
    games = json.loads((out / "games.json").read_text())["games"]
    assert [g["id"] for g in games] == ["beta", "alpha"]
    beta, alpha = games
    assert beta["title"] == "Beta" and beta["commit"] == built and beta["formerly"] == ["old-beta"] and beta["note"] == "beta note"
    assert alpha["art"] == {"folder": "art-runs/yard-alpha/final/A", "style": "B"} and beta["art"] is None
    assert alpha["saveKey"] == "yard.alpha.save" and alpha["runlogFormat"] == 1 and alpha["date"]
    # A game may have no rules wiki; the list says which do, and the shelf links only those (site2, 2026-12-08: the
    # shell's stub had none, and its row's "Rules wiki" opened a 404).
    assert (alpha["wiki"], beta["wiki"]) == (True, False)
    # The client was built with the commit it names in every run, and sends its runs beside the page.
    assert f"Alpha {built} runlog" in (out / "alpha" / "index.html").read_text()
    assert not (out / "gamma").exists()
    assert (out / "_runlog" / "server.mjs").is_file()


def test_a_deploy_builds_only_the_games_whose_pins_moved(repo, tmp_path):
    first = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha", first)
    pin(repo, "beta", first)
    made = lambda out, gid: (out / gid / "made.txt").read_text()
    a, b, c, d = (tmp_path / x for x in "abcd")
    assert build(repo, a).returncode == 0
    manifest(repo, "beta", client="yard/games/beta/client", toySaveKey="yard.beta.save", title="Beta Two")
    git(repo, "commit", "-qam", "beta moves on")
    pin(repo, "beta", git(repo, "rev-parse", "HEAD"))
    r = build(repo, b)
    assert r.returncode == 0, r.stderr + r.stdout
    assert made(b, "alpha") == made(a, "alpha") and made(b, "beta") != made(a, "beta")
    assert "Beta Two" in (b / "beta" / "index.html").read_text()
    games = json.loads((b / "games.json").read_text())["games"]
    assert [(g["id"], g["title"]) for g in games] == [("alpha", "Alpha"), ("beta", "Beta Two")]
    # The kept build is the settings' too, and can be set aside.
    assert build(repo, c, YARD_MUSIC="optional").returncode == 0 and made(c, "alpha") != made(a, "alpha")
    assert build(repo, d, YARD_SHELF_CACHE="off").returncode == 0 and made(d, "alpha") != made(a, "alpha")


def test_no_pin_no_game(repo, tmp_path):
    out = tmp_path / "out"
    r = build(repo, out)
    assert r.returncode == 0, r.stderr + r.stdout
    assert json.loads((out / "games.json").read_text()) == {"games": []}


def test_refuses_two_games_with_one_save_key(repo, tmp_path):
    manifest(repo, "beta", client="yard/games/beta/client", toySaveKey="yard.alpha.save")
    git(repo, "commit", "-qam", "beta saves where alpha does")
    head = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha", head)
    pin(repo, "beta", head)
    r = build(repo, tmp_path / "out")
    assert r.returncode != 0
    assert "alpha and beta share one save key (yard.alpha.save)" in r.stderr


def test_refuses_an_id_another_game_was_formerly(repo, tmp_path):
    manifest(repo, "beta", client="yard/games/beta/client", formerly=["alpha"], toySaveKey="yard.beta.save")
    git(repo, "commit", "-qam", "beta was alpha")
    head = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha", head)
    pin(repo, "beta", head)
    r = build(repo, tmp_path / "out")
    assert r.returncode != 0
    assert "beta was formerly alpha, which is another game's id" in r.stderr


def test_refuses_a_pin_whose_commit_is_not_here(repo, tmp_path):
    pin(repo, "alpha", "0123456789abcdef0123456789abcdef01234567")
    r = build(repo, tmp_path / "out")
    assert r.returncode != 0
    assert "which this repository does not hold (git fetch origin)" in r.stderr


def test_a_pinned_game_with_no_client_fails_the_build(repo, tmp_path):
    pin(repo, "gamma", git(repo, "rev-parse", "HEAD"))
    r = build(repo, tmp_path / "out")
    assert r.returncode != 0
    assert "gamma has no client" in r.stderr


# Regression (site check, 2026-12-08): a game whose own shelf:build exited cleanly without its page was listed, and
# its row's Play opened a blank page. The site's build checks the page itself instead of trusting each game's steps.
def test_refuses_a_pinned_game_whose_build_wrote_no_page(repo, tmp_path):
    manifest(repo, "alpha", client="yard/games/alpha/client", toySaveKey="yard.alpha.save", toyNoPage=True)
    git(repo, "commit", "-qam", "alpha's build writes no page")
    pin(repo, "alpha", git(repo, "rev-parse", "HEAD"))
    out = tmp_path / "out"
    r = build(repo, out)
    assert r.returncode != 0
    assert "alpha's build has no page (alpha/index.html)" in r.stderr
    assert not (out / "games.json").exists()


# The second game's client is a module the shell draws (yard/packages/core clientOf), not a folder with its own build.
# The site's build linked the music cache into `<client>/node_modules`, which for a module is a path through a file:
# mkdir failed and the whole shelf with it.
def test_a_game_drawn_by_the_shell_is_built_beside_one_with_its_own_client(repo, tmp_path):
    manifest(repo, "delta", client="yard/games/delta/client/index.tsx", toySaveKey="yard.delta.save")
    put(repo / "yard" / "games" / "delta" / "client" / "index.tsx", "export default {};\n")
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", "delta, drawn by the shell")
    head = git(repo, "rev-parse", "--short=8", "HEAD")
    pin(repo, "alpha", head)
    pin(repo, "delta", head)
    out = tmp_path / "out"
    r = build(repo, out)
    assert r.returncode == 0, r.stderr + r.stdout
    games = json.loads((out / "games.json").read_text())["games"]
    assert [(g["id"], g["saveKey"], g["commit"]) for g in games] == [("alpha", "yard.alpha.save", head), ("delta", "yard.delta.save", head)]
    assert f"Delta {head} runlog" in (out / "delta" / "index.html").read_text()


# The first game's path, /roguelike/four-dollars/, shipped on 2026-12-06. Renaming its id must be one data change (the
# game's folder, its manifest's id and `formerly`, its pin), and the old path must then answer with a redirect to the
# new one, subpath and query kept, with no code changed and the game still No. 01.
def test_renaming_a_game_is_one_data_change_and_its_old_path_redirects(repo, tmp_path):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from src.server.roguelike import mount_roguelikes

    pin(repo, "alpha", git(repo, "rev-parse", "HEAD"))
    pin(repo, "beta", git(repo, "rev-parse", "HEAD"))
    git(repo, "mv", "yard/games/alpha", "yard/games/alpha-two")
    manifest(repo, "alpha-two", client="yard/games/alpha-two/client", formerly=["alpha"], toySaveKey="yard.alpha.save")
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", "alpha is alpha-two")
    renamed = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha-two", renamed)

    out = tmp_path / "out"
    r = build(repo, out)
    assert r.returncode == 0, r.stderr + r.stdout
    games = json.loads((out / "games.json").read_text())["games"]
    assert [(g["id"], g["formerly"]) for g in games] == [("alpha-two", ["alpha"]), ("beta", ["old-beta"])]
    assert games[0]["saveKey"] == "yard.alpha.save"

    app = FastAPI()
    assert mount_roguelikes(app, out) == ["alpha-two", "beta"]
    client = TestClient(app)
    for old, new in [
        ("/roguelike/alpha", "/roguelike/alpha-two/"),
        ("/roguelike/alpha/", "/roguelike/alpha-two/"),
        ("/roguelike/alpha/wiki/index.html?q=1", "/roguelike/alpha-two/wiki/index.html?q=1"),
        ("/roguelike/alpha/save-format.json", "/roguelike/alpha-two/save-format.json"),
    ]:
        moved = client.get(old, follow_redirects=False)
        assert (moved.status_code, moved.headers["location"]) == (308, new)
    assert "Alpha-Two" in client.get("/roguelike/alpha/").text


# localStorage is the whole site's: a game keeps its save, settings, player id, runs and queue under one prefix
# (entry.storage; yard-site2's trunk side, 2026-12-08). Two games that differ only in their save key would still
# overwrite each other's settings and queue, so the build refuses one prefix twice. A build made before entries named
# their prefix is read by its save key less the last name.
def test_refuses_two_games_with_one_storage_prefix(repo, tmp_path):
    manifest(repo, "beta", client="yard/games/beta/client", toySaveKey="yard.beta.save", toyStorage="yard.alpha.")
    git(repo, "commit", "-qam", "beta keeps its keys where alpha does")
    head = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha", head)
    pin(repo, "beta", head)
    r = build(repo, tmp_path / "out")
    assert r.returncode != 0
    assert "alpha and beta share one storage prefix (yard.alpha.)" in r.stderr


def test_lists_each_games_storage_prefix(repo, tmp_path):
    manifest(repo, "beta", client="yard/games/beta/client", toySaveKey="yard.beta.save", toyStorage="yard.beta.")
    git(repo, "commit", "-qam", "beta names its prefix")
    head = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha", head)
    pin(repo, "beta", head)
    out = tmp_path / "out"
    r = build(repo, out)
    assert r.returncode == 0, r.stderr + r.stdout
    assert [(g["id"], g["storage"]) for g in json.loads((out / "games.json").read_text())["games"]] == [("alpha", "yard.alpha."), ("beta", "yard.beta.")]
