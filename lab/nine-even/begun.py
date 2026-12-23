"""begun.py write|play FOLDER   in the tree it is run from: matches of all nine decks begun under the old lists, and (under the new ones) played to their end."""
import json, random, sys, itertools
from collections import Counter
from pathlib import Path
from src.table import store
from src.table.match import Match, Setup
from tests.table.test_match import _Random, walk
from src.cards.hearth.decks import LISTS
F = Path(sys.argv[2]); D = list(LISTS)
cards = lambda g: [Counter([c.key for c in (*s.hand, *s.deck, *s.grave)] + [t.card.key for t in s.hearth] + [m.key for m in s.board] + ["list:" + k for k in s.list]) for s in g.core.sides]
if sys.argv[1] == 'write':
    n = {}
    for k, (a, b) in enumerate(itertools.combinations(D, 2)):
        m = Match(f'{k:016x}', Setup('hearthstone', (a, b), k % 2, 'regular', 1000 + k)); m.bots = {p: _Random(k) for p in m.bots}
        walk(m, random.Random(k), 1 + k % 25)
        if m.ended is None: store.save(m, F); n[m.id] = [a, b, len(m.steps), [sorted(x.elements()) for x in cards(m.game)], sorted(x.id for x in m.now.moves)]
    json.dump(n, open(F / 'begun.txt', 'w')); print(len(n), 'written')
else:
    n = json.load(open(F / 'begun.txt')); how = Counter(); end = Counter()
    for i, (a, b, steps, had, moves) in n.items():
        m, _ = store.load(i, F); same = [sorted(x.elements()) for x in cards(m.game)] == had; how['its own cards' if same else 'OTHER CARDS', 'its moves' if sorted(x.id for x in m.now.moves) == moves else 'OTHER MOVES', m.undo_refusal or 'can be undone'] += 1
        m.bots = {p: _Random(1) for p in m.bots}; r = random.Random(1)
        for _ in range(400):
            if m.ended is not None: break
            walk(m, r, 1)
        end['played to its end' if m.ended is not None else 'NOT ENDED'] += 1
    print(dict(how)); print(dict(end))
