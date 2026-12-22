"""Starts this worktree's server, sets bot games going and times /health meanwhile.
stall.py [bot-game|match|both] [games] [difficulty] [mode] [seconds]"""
import json, os, subprocess, sys, threading, time, urllib.request, urllib.error
what, n, level, mode, secs = (sys.argv[1:] + ["bot-game", "1", "hard", "mtg", "45"][len(sys.argv) - 1:])
n, secs = int(n), float(secs)
port = 8391
env = dict(os.environ, HYPERDRAFT_SPECTATOR_ENABLED="false")
log = open("/tmp/bot-games/server.log", "w")
srv = subprocess.Popen([sys.executable, "/tmp/bot-games/gcserver.py", str(port)],
                       stdout=log, stderr=log, env=env)
base = f"http://127.0.0.1:{port}"
def req(path, body=None, method=None, timeout=120):
    r = urllib.request.Request(base + path, None if body is None else json.dumps(body).encode(), {"Content-Type": "application/json"}, method=method)
    try:
        with urllib.request.urlopen(r, timeout=timeout) as a: return a.status, json.loads(a.read() or b"null")
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:300]
    except Exception as e: return 0, repr(e)
try:
    for _ in range(400):
        if req("/health", timeout=2)[0] == 200: break
        time.sleep(0.25)
    waits, stop = [], threading.Event()
    def pulse():
        while not stop.is_set():
            t = time.perf_counter(); s, _ = req("/health"); waits.append((t, time.perf_counter() - t, s)); time.sleep(0.02)
    th = threading.Thread(target=pulse); th.start(); time.sleep(1); base_n = len(waits)
    t0 = time.perf_counter(); ids = []
    for i in range(n):
        t = time.perf_counter()
        if what == "bot-game":
            s, a = req("/api/bot-game/start", {"mode": mode, "delay_ms": 0, "bot1_difficulty": level, "bot2_difficulty": level})
            ids.append(("bot-game", a.get("game_id") if s == 200 else None))
        else:
            s, a = req("/api/match/create", {"mode": what if what != "match" else "bot_vs_bot", "game_mode": mode, "ai_difficulty": level, "player_name": "x"})
            if s == 200:
                s, b = req(f"/api/match/{a['match_id']}/start", {}); a = {**a, "start": b}
            ids.append(("match", a.get("match_id") if isinstance(a, dict) else None))
        print(f"start {i}: {s} {str(a)[:160]} in {time.perf_counter()-t:.2f}s", flush=True)
    states = []
    while time.perf_counter() - t0 < secs:
        for k, g in ids:
            if g:
                t = time.perf_counter(); s, a = req(f"/api/{k}/{g}/state"); states.append(time.perf_counter() - t)
        time.sleep(0.5)
    stop.set(); th.join()
    for k, g in ids:
        if g: print(k, g, "status", req(f"/api/{k}/{g}/status")[1] if k == "bot-game" else "", "turn", (req(f"/api/{k}/{g}/state")[1] or {}).get("turn_number"))
    before = [w for _, w, _ in waits[:base_n]]; during = sorted((w for _, w, _ in waits[base_n:]), reverse=True)
    print(f"before: longest {max(before)*1000:.0f} ms of {len(before)}")
    print(f"during: longest {during[0]:.2f} s, next {[round(w, 2) for w in during[1:6]]}, median {during[len(during)//2]*1000:.0f} ms, {len(during)} asked, bad {[s for *_, s in waits if s != 200]}")
    print(f"state: longest {max(states or [0]):.2f} s")
finally:
    srv.terminate(); srv.wait(20); print("".join(l for l in open("/tmp/bot-games/server.log") if l.startswith("GC"))[-900:])
