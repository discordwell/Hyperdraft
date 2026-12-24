"""Checks the roguelike shelf as a visitor reaches it (deploy.sh's last step; scripts/roguelike/local-site.sh).

    python3 check-shelf.py [base-url [id ...]]      (default http://127.0.0.1:8030)

Reads /roguelike/games.json from the server, the games published there. Each id
given must be among them: deploy.sh gives those that were live before it. For
each: the page and its scripts are served,
save-format.json reads and matches the list's save key, its rules wiki is served
when the list says it has one (the shelf links it then), the music beds and the
pictures are counted (missing ones are reported, not failed). Then the run
log route: a malformed chunk is refused (400: the route reaches the service and
its parser), and a check run's first chunk is stored and, sent again, appends
nothing: the record went to the service's volume and was read back from it.
The check run's id starts with "r-deploy-check-"; deploy.sh deletes its file.
Last the ask route: a question past the 8 KiB a body may hold is refused 413,
which needs no key and asks no model (a 405 means the games' files took the
POST). A server whose code has no ask at all is told (WARN), not failed.

Prints one line a check, OK, WARN or FAIL; exits 1 when any FAIL. Python's
standard library only: it runs inside the site's container.
"""

import json
import re
import sys
import time
import urllib.error
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8030").rstrip("/")
failed = False


def say(kind: str, text: str) -> None:
    global failed
    failed = failed or kind == "FAIL"
    print(f"{kind} {text}", flush=True)


def get(path: str) -> bytes:
    with urllib.request.urlopen(BASE + path, timeout=10) as r:
        return r.read()


def post(path: str, body: bytes) -> tuple[int, dict]:
    req = urllib.request.Request(BASE + path, data=body, method="POST", headers={"content-type": "text/plain"})
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except ValueError:
            return e.code, {}


try:
    games = json.loads(get("/roguelike/games.json"))["games"]
except Exception as e:  # noqa: BLE001 - any failure here is the check's answer
    say("FAIL", f"the shelf's list /roguelike/games.json: {e}")
    sys.exit(1)
say("OK" if games else "WARN", f"the shelf lists {len(games)} game{'s' if len(games) != 1 else ''}: {', '.join(g['id'] for g in games) or 'none'}")

for gid in sys.argv[2:]:
    if gid not in [g["id"] for g in games]:
        say("FAIL", f"{gid} was live and is not on the shelf now")

for g in games:
    gid = g["id"]
    base = f"/roguelike/{gid}/"
    try:
        page = get(base).decode()
        # A page starts its script by a tag of its own, or, since the still first picture (23 December 2026), names it in
        # a preload link and starts it once that picture stands (data-early-script).
        scripts = re.findall(r'<(?:script|link [^>]*data-early-script)\b[^>]*?(?:src|href)="\./(assets/[^"]+\.js)"', page)
        if not scripts:
            say("FAIL", f"{gid}: {base} is not the game's page (its published build is not whole?)")
            continue
        for s in scripts:
            get(base + s)
        fmt = json.loads(get(base + "save-format.json"))
        if fmt.get("key") != g.get("saveKey"):
            say("FAIL", f"{gid}: save-format.json keeps saves under {fmt.get('key')}, the list says {g.get('saveKey')}")
            continue
        if g.get("wiki", True):
            get(base + "wiki/index.html")
    except Exception as e:  # noqa: BLE001
        say("FAIL", f"{gid}: {e}")
        continue
    try:
        beds = f"{len(json.loads(get(base + 'audio/index.json')).get('beds', {}))} music beds"
    except Exception:  # noqa: BLE001 - a game may have no music
        beds = "no music index"
    art = g.get("art")
    pictures = None
    if art:
        try:
            pictures = len(json.loads(get(f"{base}art/{art['style']}/status.json")).get("real", {}))
        except Exception:  # noqa: BLE001
            pictures = None
    wiki = "its wiki" if g.get("wiki", True) else "no wiki"
    say("OK", f"{gid}: page and scripts served, {wiki}; {beds}; {'no art named' if not art else f'{pictures} pictures'}")
    if art and not pictures:
        say("WARN", f"{gid}: no pictures in {art['folder']} on this host; every picture is drawn in code until 'make seed-yard-art'")

if games:
    gid = games[0]["id"]
    route = f"/roguelike/{gid}/runlog"
    status, _ = post(route, b"{not a chunk")
    say("OK" if status == 400 else "FAIL", f"run log route: a malformed chunk answered {status} (400 expected)")
    run_id = f"r-deploy-check-{int(time.time())}"
    head = {
        "t": "head", "format": games[0].get("runlogFormat", 1), "game": games[0].get("game", gid),
        "build": {"commit": "deploy-check", "contentHash": "deploy-check", "schema": 0, "tuning": None},
        "setup": {"seed": 0, "difficulty": "regular", "coldOpen": "deploy-check"},
        "runId": run_id, "playerId": "p-deploy-check", "startedAt": None, "who": {"kind": "human"}, "start": "deploy-check", "source": "live",
    }
    chunk = json.dumps({"runId": run_id, "chunk": 0, "lines": [head]}).encode()
    first = post(route, chunk)
    again = post(route, chunk)
    ok = first == (200, {"ok": True, "appended": 1}) and again == (200, {"ok": True, "appended": 0})
    say("OK" if ok else "FAIL", f"run log store: a check run {run_id} stored ({first[0]}, {first[1].get('appended')} appended), then sent again ({again[0]}, {again[1].get('appended')} appended)")
    print(f"CHECK-RUN {run_id}")
    # deploy.sh runs this file from the deploying checkout, which may be newer than the code it deployed: an id no game
    # can have is answered with the ask's own reason only by a server whose code holds the ask.
    _, none = post("/roguelike/deploy_check/ask", b"{}")
    if not isinstance(none.get("reason"), str):
        say("WARN", "ask route: this server has none (its code is older than this check)")
    else:
        status, _ = post(f"/roguelike/{gid}/ask", json.dumps({"q": "x" * 9000}).encode())
        say("OK" if status == 413 else "FAIL", f"ask route: an oversized question answered {status} (413 expected)")

sys.exit(1 if failed else 0)
