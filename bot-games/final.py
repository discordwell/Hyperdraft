"""Ten bot games asked for at once, then one of every game; /health all the while."""
import sys; sys.argv = [sys.argv[0]]
src = open("/tmp/bot-games/stall.py").read()
head, tail = src.split("    t0 = time.perf_counter(); ids = []\n")
play = '''    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(10) as many:
        got = list(many.map(lambda i: req("/api/bot-game/start", {"mode": "mtg", "delay_ms": 0}), range(10)))
    print("ten at once:", sorted(s for s, _ in got), next((a for s, a in got if s == 429), None))
    def end(gid, most=150):
        t = time.perf_counter()
        while time.perf_counter() - t < most:
            s, a = req(f"/api/bot-game/{gid}/status")
            if s == 200 and a["status"] == "finished": return round(time.perf_counter() - t, 1), a["turn"], bool(a["winner"])
            time.sleep(0.2)
        return "STILL RUNNING", a
    for s, a in got:
        if s == 200: print("mtg", end(a["game_id"]))
    for mode in ("hearthstone", "yugioh", "pokemon", "minecraft", "finance", "depths", "scp", "cats", "clankers"):
        n0 = len(waits); s, a = req("/api/bot-game/start", {"mode": mode, "delay_ms": 0})
        done = end(a["game_id"], 60) if s == 200 else a
        print(mode, s, done, "longest wait", round(max(w for _, w, _ in waits[n0:] or [(0, 0, 0)]), 2), flush=True)
    s, a = req("/api/match/create", {"mode": "bot_vs_bot", "game_mode": "hearthstone", "player_name": "x"})
    print("match start", req(f"/api/match/{a['match_id']}/start", {}), "again", req(f"/api/match/{a['match_id']}/start", {}))
    stop.set(); th.join()
    print("longest waits in all", sorted((round(w, 2) for _, w, _ in waits[base_n:]), reverse=True)[:6])
finally:
'''
exec(compile(head + play + tail.split("finally:\n")[1], "final", "exec"))
