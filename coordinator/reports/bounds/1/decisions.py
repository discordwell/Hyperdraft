"""decisions.py GAME BOTS FIRST COUNT   Matches without a clock: every move as a number, so that two trees can be compared; and what each match took."""
import hashlib, importlib, json, os, sys, time
sys.path.insert(0, os.getcwd())
GAME, BOTS, FIRST, COUNT = sys.argv[1], sys.argv[2].split(":"), int(sys.argv[3]), int(sys.argv[4])
from src.ai.core.uncollected import uncollected
r = importlib.import_module(f"src.ai.{GAME}.registry"); core = importlib.import_module(f"src.engine.{GAME}_core")
PORT = importlib.import_module(f"src.ai.{GAME}.port").PORT
for k in range(FIRST, FIRST + COUNT):
    pairs = r.pairings(); a, b = pairs[k % len(pairs)]
    m = r.build_match(600_000 + k, a, b, r.BOTS[BOTS[0]](k * 2, a), r.BOTS[BOTS[1]](k * 2 + 1, b))
    ids, copies, start = [], core.COPIES[0], time.process_time()
    while (d := PORT.decision(m.game)) is not None and len(ids) < 1500:
        with uncollected():
            action = m.bots[d.seat].decide(m.game, d, PORT)
        ids.append(action.id)
        if not PORT.apply(m.game, action).ok:
            break
    print(json.dumps({"k": k, "decks": [a, b], "moves": len(ids), "all": hashlib.sha1(" ".join(ids).encode()).hexdigest()[:12],
                      "copies": core.COPIES[0] - copies, "s": round(time.process_time() - start, 1)}), flush=True)
