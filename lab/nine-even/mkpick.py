"""mkpick.py OUT.json "Deck: +1 card -1 card; Deck: .."   a pick by hand, checked"""
import sys, json, os
sys.path.insert(0, '$LEAD/reports/even'); import hearthstone as H
p = {}
for part in sys.argv[2].split(';'):
    d, _, x = part.strip().partition(':'); w = x.replace(',', ' ').split(); p[d] = {}
    for n, c in zip(w[::2], w[1::2]): p[d][c] = p[d].get(c, 0) + int(n)
    now = {c: H.DECKS[d].get(c, 0) + p[d].get(c, 0) for c in {**H.DECKS[d], **p[d]}}
    assert sum(p[d].values()) == 0 and all(0 <= n <= 2 for n in now.values()) and all(c in H.K.CARDS and H.K.CARDS[c].cls in (d, 'Neutral') for c in p[d]), (d, p[d])
json.dump(dict(decks=p, numbers={}), open(sys.argv[1], 'w'), indent=1); print(p)
