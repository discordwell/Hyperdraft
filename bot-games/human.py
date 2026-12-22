"""A person who only passes against the old Magic bot: how long does /health wait meanwhile?"""
import sys; sys.argv = [sys.argv[0]]
src = open("/tmp/bot-games/stall.py").read()
head, tail = src.split("    t0 = time.perf_counter(); ids = []\n")
play = '''    t0 = time.perf_counter()
    s, a = req("/api/match/create", {"mode": "human_vs_bot", "game_mode": "mtg", "ai_difficulty": "medium", "player_name": "x"})
    mid, me = a["match_id"], a["player_id"]
    threading.Thread(target=req, args=(f"/api/match/{mid}/start", {}), daemon=True).start()
    time.sleep(1)
    while time.perf_counter() - t0 < 40:
        s, c = req(f"/api/match/{mid}/choice?player_id={me}")
        c = c.get("pending_choice") if s == 200 else None
        if c and c.get("id"):
            o = [x.get("id", x.get("index")) if isinstance(x, dict) else x for x in c["options"][:c["min_choices"]]]
            req(f"/api/match/{mid}/choice", {"choice_id": c["id"], "player_id": me, "selected": o})
        else:
            s, r = req(f"/api/match/{mid}/action", {"action_type": "PASS", "player_id": me})
            if s == 400: break
    stop.set(); th.join()
    print("turn", (req(f"/api/match/{mid}/state")[1] or {}).get("turn_number"))
    during = sorted((w for _, w, _ in waits[base_n:]), reverse=True)
    print("person against bot, longest waits", [round(w, 2) for w in during[:6]])
finally:
'''
exec(compile(head + play + tail.split("finally:\n")[1], "human", "exec"))
