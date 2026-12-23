import sys, random, time
sys.path.insert(0, "$LEAD/reports/bounds/2")
sys.argv = ["x"]
from common import *
import full
reg, core, port = game("cats")
from src.table.game import table_game
rules = table_game("cats")
worst = []
for seed in range(3000):
    h, decks = full.cats(random.Random(seed))
    d = port.decision(h)
    b = time.process_time()
    ws = rules.worlds(h, d.seat)
    boards = [rules.board(w, d.seat) for w in ws]
    worst.append((round(time.process_time() - b, 3), len(ws), seed, h.phase))
print(sorted(worst)[-4:], max(w[1] for w in worst))
