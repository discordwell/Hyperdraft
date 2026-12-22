"""use.py FILES...   from the EARLY lines: how often a match in which its owner had the card in the deck saw it played, burned, taken back; flags the forgotten and the automatic"""
import sys, json, collections, os
sys.path.insert(0, os.getcwd())
from src.cards.hearth import decks
from src.engine.hearthstone_core import CARDS
R = [r for p in sys.argv[1:] for line in open(p) if line.startswith('EARLY') for r in json.loads(line[6:])]
n = collections.Counter(); T = collections.defaultdict(lambda: [0, 0, 0]); 
for a, b, won, ea, eb, st in R:
    for x, s in ((a, st[0]), (b, st[1])):
        n[x] += 1
        for c, v in s.items():
            for i in (0, 1, 2): T[x, c][i] += v[i]
alone = collections.defaultdict(lambda: [0, 0, 0, 0])
for x, l in decks.LISTS.items():
    for c, k in l.items():
        p, q, t = (v / max(1, n[x] * k) for v in T[x, c])
        for i, v in enumerate((*T[x, c], n[x] * k)): alone[c][i] += v
        if p < .12 or q < .02 and not CARDS[c].is_trap: print(f'{x} {CARDS[c].name}: played {p:.2f} burned {q:.2f} taken back {t:.2f} a copy a match')
print('-- over all decks')
for c, (p, q, t, m) in sorted(alone.items(), key=lambda v: v[1][0] / v[1][3]):
    if (p / m < .15 or q / m < .03) and not CARDS[c].is_trap: print(f'{CARDS[c].name}: played {p/m:.2f} burned {q/m:.2f}')
