"""Matches with a deck of one card or none: what does a quick second request on the same connection see?"""
import http.client, json, os, subprocess, sys, time, urllib.request
port = 8392
log = open("/tmp/bot-games/short.log", "w")
srv = subprocess.Popen([sys.executable, "-m", "uvicorn", "src.server.main:socket_app", "--port", str(port), "--log-level", "info"], stdout=log, stderr=log)
def ask(c, method, path, body=None):
    t = time.perf_counter()
    try:
        c.request(method, path, None if body is None else json.dumps(body), {"Content-Type": "application/json"})
        r = c.getresponse(); d = r.read()
        return r.status, d[:110], round(time.perf_counter() - t, 2)
    except Exception as e: c.close(); return "DROPPED", repr(e), round(time.perf_counter() - t, 2)
try:
    for _ in range(400):
        try: urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=2); break
        except Exception: time.sleep(0.25)
    for mode in ("human_vs_bot",):
        for deck in (["Lightning Bolt"], ["No Such Card"]):
            for go in range(1):
                c = http.client.HTTPConnection("127.0.0.1", port, timeout=60)
                s, d, w = ask(c, "POST", "/api/match/create", {"mode": mode, "game_mode": "mtg", "player_name": "x", "player_deck": deck, "ai_deck": deck})
                if s != 200: print(mode, deck, "create", s, d); break
                full = json.loads((lambda: d)()) if d.endswith(b"}") else None
                mid = d.split(b'"match_id":"')[1].split(b'"')[0].decode()
                pid = d.split(b'"player_id":"')[1].split(b'"')[0].decode()
                a = ask(c, "POST", f"/api/match/{mid}/start", {})
                b = ask(c, "GET", f"/api/match/{mid}/state" + (f"?player_id={pid}" if pid else ""))
                e = ask(c, "POST", f"/api/match/{mid}/action", {"action_type": "PASS", "player_id": pid or "x"})
                print(mode, deck, "start", a, "state", b[0], b[2], "| action", e, flush=True)
finally:
    srv.terminate()
    try: srv.wait(10)
    except Exception: srv.kill()
    print(open("/tmp/bot-games/short.log").read()[:6000])
