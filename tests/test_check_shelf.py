"""The deploy's shelf check reads the games from the server's list (scripts/roguelike/check-shelf.py).

D4 (docs/yard/site/DESIGN.md 2): the deploy found the games by grepping a
TypeScript file, so a game on the server but not in that file went unchecked.
Here the check runs against a real server over a scratch shelf of two games: it
checks each game the list names, refuses to pass when a listed game is not
served, proves the run log route reaches a store and reads back from it, and
that the ask route is there in front of the games' files.
"""

import json
import shutil
import socket
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import uvicorn
from fastapi import FastAPI

from src.server.roguelike import mount_roguelikes

from roguelike_shelf import folder, put

ROOT = Path(__file__).resolve().parents[1]
CHECK = ROOT / "scripts" / "roguelike" / "check-shelf.py"


def _build(root: Path, gid: str, files: dict | None = None) -> None:
    put(root, gid, {"audio/index.json": '{"beds": {"a": 1}}', **(files or {})})


class _Store:
    """A stand-in run log service: 400 for what is not JSON, and the store's answer for a chunk (each line once)."""

    def __init__(self):
        held: set[str] = set()

        class Handler(BaseHTTPRequestHandler):
            def do_POST(self):
                body = self.rfile.read(int(self.headers.get("content-length") or 0)) if self.headers.get("content-length") else self._chunked()
                try:
                    chunk = json.loads(body)
                    fresh = [ln for ln in chunk["lines"] if f"{chunk['runId']}:{ln['t']}" not in held]
                    held.update(f"{chunk['runId']}:{ln['t']}" for ln in fresh)
                    status, out = 200, {"ok": True, "appended": len(fresh)}
                except (ValueError, KeyError, TypeError):
                    status, out = 400, {"ok": False, "error": "not a chunk"}
                data = json.dumps(out).encode()
                self.send_response(status)
                self.send_header("content-length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def _chunked(self) -> bytes:
                data = b""
                while (size := int(self.rfile.readline().strip(), 16)) != 0:
                    data += self.rfile.read(size)
                    self.rfile.readline()
                self.rfile.readline()
                return data

            def log_message(self, *args):
                pass

        self.server = HTTPServer(("127.0.0.1", 0), Handler)
        self.url = f"http://127.0.0.1:{self.server.server_address[1]}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()


def _serve(root: Path, runlog: str, ask: str = "first") -> tuple[uvicorn.Server, str]:
    """``ask``: "first" as mount_roguelikes registers it, "late" after the games' file mounts, "none" not at all (a
    server whose code is older than the ask)."""
    app = FastAPI()
    mount_roguelikes(app, root, runlog_service=runlog)
    route = [r for r in app.router.routes if getattr(r, "path", "") == "/roguelike/{game_id}/ask"]
    rest = [r for r in app.router.routes if r not in route]
    app.router.routes = {"first": app.router.routes, "late": rest + route, "none": rest}[ask]
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    # loop="asyncio": the default picks uvloop and sets its policy for the whole process, after which every later
    # test that asks asyncio for the current loop fails ("There is no current event loop").
    server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error", loop="asyncio"))
    threading.Thread(target=server.run, daemon=True).start()
    for _ in range(100):
        if server.started:
            break
        time.sleep(0.05)
    return server, f"http://127.0.0.1:{port}"


def _check(base: str, *ids: str) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, str(CHECK), base, *ids], capture_output=True, text=True, timeout=60)


def test_checks_every_game_the_server_lists_and_the_run_log_round_trip(tmp_path):
    _build(tmp_path, "alpha")
    _build(tmp_path, "beta")
    store = _Store()
    server, base = _serve(tmp_path, store.url)
    try:
        r = _check(base)
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert r.returncode == 0, r.stdout + r.stderr
    assert "OK the shelf lists 2 games: alpha, beta" in r.stdout
    assert "OK alpha: page and scripts served, no wiki; 1 music beds; no art named" in r.stdout
    assert "OK beta: page and scripts served" in r.stdout
    assert "OK run log route: a malformed chunk answered 400" in r.stdout
    assert "(200, 1 appended), then sent again (200, 0 appended)" in r.stdout
    assert "CHECK-RUN r-deploy-check-" in r.stdout
    assert "OK ask route: an oversized question answered 413" in r.stdout


# A page that shows its still first picture names its script in a preload link and starts it later: on 23 December 2026 the
# check called five whole games broken, and every deploy of the site failed on it.
def test_a_page_that_starts_its_script_after_its_first_picture_is_whole(tmp_path):
    _build(tmp_path, "alpha", {"index.html": '<!doctype html><title>alpha</title><link rel="modulepreload" crossorigin data-early-script href="./assets/index-a.js"><link rel="modulepreload" crossorigin href="./assets/later.js">', "assets/index-a.js": "1"})
    _build(tmp_path, "beta", {"index.html": '<!doctype html><title>beta</title><link rel="modulepreload" crossorigin href="./assets/later.js">', "assets/later.js": "1"})
    store = _Store()
    server, base = _serve(tmp_path, store.url)
    try:
        r = _check(base)
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert "OK alpha: page and scripts served" in r.stdout, r.stdout
    assert "FAIL beta: /roguelike/beta/ is not the game's page" in r.stdout
    assert r.returncode == 1


def test_fails_when_a_listed_game_is_not_served(tmp_path):
    _build(tmp_path, "alpha")
    _build(tmp_path, "beta")
    shutil.rmtree(tmp_path / "beta")
    store = _Store()
    server, base = _serve(tmp_path, store.url)
    try:
        r = _check(base)
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert r.returncode == 1
    assert "FAIL beta:" in r.stdout


# The deploy says which games were live before it: a site that came up without its published folder lists none, and each
# game it does list is fine.
def test_fails_when_a_game_that_was_live_is_not_listed(tmp_path):
    _build(tmp_path, "alpha")
    store = _Store()
    server, base = _serve(tmp_path, store.url)
    try:
        assert _check(base, "alpha").returncode == 0
        r = _check(base, "alpha", "beta")
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert r.returncode == 1
    assert "FAIL beta was live and is not on the shelf now" in r.stdout


def test_fails_when_runs_are_not_recorded(tmp_path):
    _build(tmp_path, "alpha")
    server, base = _serve(tmp_path, "http://127.0.0.1:9")
    try:
        r = _check(base)
    finally:
        server.should_exit = True
    assert r.returncode == 1
    assert "FAIL run log route: a malformed chunk answered 503" in r.stdout


# The ask route answers beside each game's page; registered after the games' file mounts it would never run, since
# those answer a POST 405. The probe needs no key and asks no model.
def test_fails_when_the_ask_route_is_behind_the_games_files(tmp_path):
    _build(tmp_path, "alpha")
    store = _Store()
    server, base = _serve(tmp_path, store.url, ask="late")
    try:
        r = _check(base)
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert r.returncode == 1
    assert "FAIL ask route: an oversized question answered 405 (413 expected)" in r.stdout


# deploy.sh pipes this check from the deploying checkout, not from the ref it deployed: a deploy of code from before
# the ask from a newer checkout failed on the ask after the new site was up. A server with no ask is told, not failed.
def test_a_server_from_before_the_ask_is_told_not_failed(tmp_path):
    _build(tmp_path, "alpha")
    store = _Store()
    server, base = _serve(tmp_path, store.url, ask="none")
    try:
        r = _check(base)
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert r.returncode == 0, r.stdout
    assert "WARN ask route: this server has none (its code is older than this check)" in r.stdout


# The shelf links a game's rules wiki when the list says it has one (published.py reads it from the build). A listed
# wiki the server does not serve would be a link to a 404, so the deploy fails on it.
def test_fails_when_a_listed_wiki_is_not_served(tmp_path):
    for gid in ("alpha", "beta"):
        _build(tmp_path, gid, {"wiki/index.html": "wiki"})
    (folder(tmp_path, "alpha") / "wiki" / "index.html").unlink()
    store = _Store()
    server, base = _serve(tmp_path, store.url)
    try:
        r = _check(base)
    finally:
        server.should_exit = True
        store.server.shutdown()
    assert r.returncode == 1
    assert "FAIL alpha: HTTP Error 404" in r.stdout
    assert "OK beta: page and scripts served, its wiki;" in r.stdout
