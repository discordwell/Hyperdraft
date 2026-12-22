import base, sys, pickle
from base import *
import exact as X
from src.table.games.scp import GAME
from src.ai.scp import win as W
D = pickle.load(open('d0.pkl', 'rb'))
for d in D:
    if [str(d['k']), str(d['pos']['turn'])] in [a.split(':') for a in sys.argv[1:]]:
        s = up(d['pos']); t = GAME.tell(GAME.board(Game(s), SEATS[d['seat']])).split('\n'); print('\n'.join(x[:420] for x in t if not x.startswith(('Of the guards', '  thrown', '  monsters')))); p = X.passed(s, d['seat'])
        print('DID', X.say(s, d['old']), 'SAFE', [X.say(s, x) for x in d['safe']], 'PASS DEAD', X.dead(p) if p else None); L = W.Look(s, d['seat'], 20000, W.DULL)
        w = L.after(L.here, d['old'])[0]; print('after it: judge finds', X.stop(up({**d['pos']}), d['seat'], 1500)[1], '\n')
