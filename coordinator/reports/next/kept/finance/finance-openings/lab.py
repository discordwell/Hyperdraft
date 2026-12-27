"""What every script here shares: SNAP (a compiled copy, snap.sh), RULE (Cash of the first turn: "1,2" = who begins 1, the other 2), PICK (a json of changed lists)."""
import json, os, sys
SNAP = os.environ.get('SNAP', 's0'); sys.path.insert(0, '/tmp/finopen/snap/' + SNAP)
from src.engine import finance_core as C
from src.cards.finance import floor as F
RULE = tuple(int(x) for x in os.environ.get('RULE', '').split(',') if x)
_new = C.new_floor

def new_floor(seed, decks, first=None):
    f = _new(seed, decks, first)
    if RULE:
        for i in (0, 1): f.seats[i].cash_most = RULE[i != f.first] - 1
    return f

def lists():
    d = {n: dict(x) for n, x in F.DECKS.items()}
    if os.environ.get('PICK'):
        for n, x in json.load(open(os.environ['PICK']))['decks'].items():
            for c, k in x.items(): d[n][c] = d[n].get(c, 0) + k
            d[n] = {c: k for c, k in d[n].items() if k}; assert sum(d[n].values()) == 30, n
    return d

def cards(l): return [C.CARDS[c] for c, n in l.items() for _ in range(n)]
