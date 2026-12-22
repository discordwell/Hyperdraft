"""many.py MODEL EFFORT MATCHES SEED WAYS PAIR...   runs ai_series.py for every DECK:FOE[:SEED], WAYS matches at a time."""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
model, effort, n, seed, ways, *pairs = sys.argv[1:]
out, game = Path("/tmp/strong/run/series"), os.environ.get("GAME", "hearthstone")
def run(x):
    i, p = x; deck, foe, *at = p.replace("_", " ").split(":")
    subprocess.run([sys.executable, "/tmp/strong/run/ai_series.py", game, "--deck", deck, "--foe", foe, "--against", "hard", "--model", model,
                    "--effort", effort, "--matches", n, "--seed", at[0] if at else str(int(seed) + 10 * i), "--at", "http://127.0.0.1:8261", "--out", str(out), "--side", "1"])
with ThreadPoolExecutor(int(ways)) as pool: list(pool.map(run, enumerate(pairs)))
print("all done")
