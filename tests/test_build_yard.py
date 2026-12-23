"""A roguelike is built from its release pin (scripts/roguelike/build-yard.sh), and so is the run log service from the
ref a deploy ships (build-runlog.sh).

On a scratch repository holding the real build scripts and a toy yard workspace whose `shelf:build` and
`runlog:bundle` stand in for the real ones: a game is built from its pinned commit (and names that commit), a build is
kept and used again, two builds at once do not harm each other, and the build refuses a game without a pin or a client
and a pin naming a commit the repository does not hold.
"""

import json
import shutil
import subprocess
from concurrent.futures import ThreadPoolExecutor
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
if (!m.toyNoPage) writeFileSync(join(values.out, "index.html"), `<p>${m.title} ${process.env.VITE_YARD_COMMIT} ${process.env.VITE_YARD_RUNLOG} music kept in ${process.env.YARD_AUDIO_CACHE}</p>`);
writeFileSync(join(values.out, "made.txt"), crypto.randomUUID());
mkdirSync(join(values.out, "assets"), { recursive: true });
writeFileSync(join(values.out, "assets", "index-1a2b.js"), `/* ${m.title} */ ${"start(); ".repeat(400)}`);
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


def pin(repo: Path, gid: str, commit: str, art: str | None = None, **more) -> None:
    put(repo / "yard" / "games" / gid / "release.json", json.dumps({"commit": commit, "art": art, "note": f"{gid} note", **more}))
    git(repo, "add", "-A")
    git(repo, "commit", "-qm", f"pin {gid}")


@pytest.fixture
def repo(tmp_path: Path) -> Path:
    repo = tmp_path / "repo"
    for f in ("build-yard.sh", "build-runlog.sh", "yard-beds-built.mjs"):
        put(repo / "scripts" / "roguelike" / f, (ROOT / "scripts" / "roguelike" / f).read_text())
    put(repo / "frontend" / "press.mjs", (ROOT / "frontend" / "press.mjs").read_text())
    yard = repo / "yard"
    put(yard / "package.json", json.dumps({"name": "yard", "private": True, "type": "module", "scripts": {"shelf:build": "node shelf.mjs", "runlog:bundle": "node bundle.mjs"}}))
    put(yard / "pnpm-lock.yaml", LOCK)
    put(yard / "shelf.mjs", FAKE_SHELF)
    put(yard / "bundle.mjs", FAKE_BUNDLE)
    put(yard / "tools" / "play-server" / "hosted.ts", "// one\n")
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


def run(repo: Path, script: str, *args: str, **more: str) -> subprocess.CompletedProcess:
    env = {**more, "PATH": subprocess.os.environ["PATH"], "HOME": subprocess.os.environ.get("HOME", "/tmp"), "YARD_AUDIO_CACHE": str(repo.parent / "audio-cache")}
    return subprocess.run(["bash", str(repo / "scripts" / "roguelike" / script), "HEAD", *args], cwd=repo, env=env, capture_output=True, text=True, timeout=300)


def build(repo: Path, out: Path, *ids: str, **more: str) -> subprocess.CompletedProcess:
    return run(repo, "build-yard.sh", str(out), *ids, **more)


def test_a_game_is_built_from_the_commit_its_pin_names(repo, tmp_path):
    built = git(repo, "rev-parse", "--short=8", "HEAD")
    pin(repo, "beta", built)
    news = {"said": "It's \"new\" $HOME", "at": "2026-12-22T07:00:00Z"}
    pin(repo, "alpha", built, art="art-runs/yard-alpha/final/A", news=news)
    # A later change to a game is not what the site serves: only its pin moves it.
    manifest(repo, "beta", client="yard/games/beta/client", formerly=["old-beta"], toySaveKey="yard.beta.save", title="Beta Unfinished")
    git(repo, "commit", "-qam", "beta's unfinished head")

    out = tmp_path / "out"
    r = build(repo, out, "alpha", "beta")
    assert r.returncode == 0, r.stderr + r.stdout
    assert sorted(p.name for p in out.iterdir()) == ["alpha", "beta"]
    # The client was built with the commit it names in every run, and sends its runs beside the page.
    assert f"Alpha {built} runlog" in (out / "alpha" / "build" / "index.html").read_text()
    assert f"Beta {built} runlog" in (out / "beta" / "build" / "index.html").read_text()
    # Each build is told where the tracks it downloads are kept, so a fresh copy of a game downloads none again.
    assert f"music kept in {(tmp_path / 'audio-cache').resolve()}<" in (out / "alpha" / "build" / "index.html").read_text()
    said = json.loads((out / "alpha" / "pin.json").read_text())
    assert (said["id"], said["commit"], said["art"], said["note"], said["news"]) == ("alpha", built, "art-runs/yard-alpha/final/A", "alpha note", news) and said["date"]
    assert json.loads((out / "beta" / "pin.json").read_text())["news"] is None


def test_a_build_holds_each_script_pressed_beside_itself(repo, tmp_path):
    pin(repo, "alpha", git(repo, "rev-parse", "HEAD"))
    r = build(repo, tmp_path / "out", "alpha")
    assert r.returncode == 0, r.stderr + r.stdout
    script = tmp_path / "out" / "alpha" / "build" / "assets" / "index-1a2b.js"
    copy = script.with_name("index-1a2b.js.br")
    assert copy.stat().st_size < script.stat().st_size / 10
    read = "process.stdout.write(require('node:zlib').brotliDecompressSync(require('node:fs').readFileSync(process.argv[1])))"
    assert subprocess.run(["node", "-e", read, str(copy)], check=True, capture_output=True, text=True).stdout == script.read_text()


def test_only_a_moved_pin_is_built(repo, tmp_path):
    first = git(repo, "rev-parse", "HEAD")
    pin(repo, "alpha", first)
    pin(repo, "beta", first)
    made = lambda out, gid: (out / gid / "build" / "made.txt").read_text()
    a, b, c, d = (tmp_path / x for x in "abcd")
    assert build(repo, a, "alpha", "beta").returncode == 0
    manifest(repo, "beta", client="yard/games/beta/client", toySaveKey="yard.beta.save", title="Beta Two")
    git(repo, "commit", "-qam", "beta moves on")
    pin(repo, "beta", git(repo, "rev-parse", "HEAD"))
    r = build(repo, b, "alpha", "beta")
    assert r.returncode == 0, r.stderr + r.stdout
    assert made(b, "alpha") == made(a, "alpha") and made(b, "beta") != made(a, "beta")
    assert "Beta Two" in (b / "beta" / "build" / "index.html").read_text()
    # The kept build is the settings' too, and can be set aside.
    assert build(repo, c, "alpha", YARD_MUSIC="optional").returncode == 0 and made(c, "alpha") != made(a, "alpha")
    assert build(repo, d, "alpha", YARD_SHELF_CACHE="off").returncode == 0 and made(d, "alpha") != made(a, "alpha")


# Two publishes of one new pin build it twice; both named their half of the cache alike, and the second to end moved
# its build inside the first's.
def test_two_builds_of_one_game_at_once_keep_one_whole_build(repo, tmp_path):
    pin(repo, "alpha", git(repo, "rev-parse", "HEAD"))
    outs = [tmp_path / x for x in "abc"]
    with ThreadPoolExecutor() as at_once:
        for r in at_once.map(lambda out: build(repo, out, "alpha", YARD_SHELF_CACHE=str(tmp_path / "kept")), outs):
            assert r.returncode == 0, r.stderr + r.stdout
    kept, = (tmp_path / "kept").iterdir()
    assert sorted(p.name for p in kept.iterdir()) == ["assets", "entry.json", "index.html", "made.txt", "wiki"]
    assert all("Alpha" in (out / "alpha" / "build" / "index.html").read_text() for out in outs)


def test_no_pin_no_build(repo, tmp_path):
    pin(repo, "alpha", git(repo, "rev-parse", "HEAD"))
    for gid in ("beta", "nope", "../alpha", "-x"):
        r = build(repo, tmp_path / "out", gid)
        assert r.returncode != 0 and f"{gid} has no release pin at HEAD" in r.stderr, gid


def test_refuses_a_pin_whose_commit_is_not_here(repo, tmp_path):
    pin(repo, "alpha", "0123456789abcdef0123456789abcdef01234567")
    r = build(repo, tmp_path / "out", "alpha")
    assert r.returncode != 0
    assert "which this repository does not hold (git fetch origin)" in r.stderr


def test_a_pinned_game_with_no_client_fails_the_build(repo, tmp_path):
    pin(repo, "gamma", git(repo, "rev-parse", "HEAD"))
    r = build(repo, tmp_path / "out", "gamma")
    assert r.returncode != 0
    assert "gamma has no client" in r.stderr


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
    r = build(repo, out, "alpha", "delta")
    assert r.returncode == 0, r.stderr + r.stdout
    assert f"Delta {head} runlog" in (out / "delta" / "build" / "index.html").read_text()


def test_the_run_log_service_is_bundled_once_and_again_when_it_changed(repo, tmp_path):
    out = lambda x: str(tmp_path / x)
    r = run(repo, "build-runlog.sh", out("a"))
    assert r.returncode == 0, r.stderr + r.stdout
    assert json.loads((tmp_path / "a" / "service.json").read_text()) == {"runlogFormat": [1]}
    kept = lambda: sorted(p.name for p in (repo / ".git" / "yard" / "shelf").iterdir())
    first = kept()
    # A deploy that changes nothing of it needs neither pnpm nor a build.
    put(repo / "yard" / "bundle.mjs", "process.exit(1)")
    git(repo, "commit", "-qam", "a bundler that fails")
    assert run(repo, "build-runlog.sh", out("b")).returncode == 0
    assert (tmp_path / "b" / "server.mjs").read_text() == (tmp_path / "a" / "server.mjs").read_text()
    put(repo / "yard" / "tools" / "play-server" / "hosted.ts", "// two\n")
    git(repo, "commit", "-qam", "the service changed")
    assert run(repo, "build-runlog.sh", out("c")).returncode != 0
    put(repo / "yard" / "bundle.mjs", FAKE_BUNDLE)
    git(repo, "commit", "-qam", "a bundler that works")
    assert run(repo, "build-runlog.sh", out("d")).returncode == 0
    assert len(kept()) == len(first) + 1
