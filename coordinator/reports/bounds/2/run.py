"""run.py <game> <matches> <out.jsonl> [first seed]: so many matches over the served decks, half Hard against Hard and half
Regular against Hard (from either seat), each in a process of its own, two at a time."""
import subprocess, sys, json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from common import game

name, n, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
first = int(sys.argv[4]) if len(sys.argv) > 4 else 1
reg, _, _ = game(name)
pairs = reg.pairings()
here = Path(__file__).parent
Path(out).parent.mkdir(parents=True, exist_ok=True)
BOTS = [("hard", "hard"), ("regular", "hard"), ("hard", "hard"), ("hard", "regular")]


def one(k):
    a, b = pairs[k * 7 % len(pairs)] if len(pairs) % 7 else pairs[k % len(pairs)]
    if k // len(pairs) % 2:
        a, b = b, a
    x, y = BOTS[(k + k // len(pairs)) % 4]
    args = [name, str(first + k), a, b, x, y, out]
    try:
        code = subprocess.run([sys.executable, str(here / "play.py"), *args], timeout=1500, capture_output=True, text=True)
        if code.returncode:
            print("FAILED", args, code.returncode, code.stderr[-600:], flush=True)
    except subprocess.TimeoutExpired:
        print("HUNG", args, flush=True)


with ThreadPoolExecutor(2) as pool:
    list(pool.map(one, range(n)))
print("done", name, n, flush=True)
