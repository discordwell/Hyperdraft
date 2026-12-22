import sys, os, json
sys.path.insert(0, '~/wt/strong-hearthstone')
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
ok=bad=0
for l in open(sys.argv[1]):
    m=json.loads(l); g=C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed']); g.blind=False
    try:
        for n,mv in enumerate(m['moves']): g.do(C.Move(*mv))
        ok += g.winner==m['w']; bad += g.winner!=m['w']
    except Exception as e:
        bad+=1
        if bad<4: print(m['da'],m['db'],m['seed'],n,len(m['moves']),e)
print(ok,bad)
