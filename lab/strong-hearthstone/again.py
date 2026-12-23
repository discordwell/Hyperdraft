"""again.py KEPT.json MOVE [SECONDS]   the kept match up to just before MOVE of the guest's: what was found, what was weighed"""
import sys, os, json, time; sys.path.insert(0, os.getcwd())
from src.table.match import Match
from src.table.game import Setup
from src.table import thinking
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import judge, GUIDE
from src.ai.hearthstone.win import Eyes
def upto(path, move, nth=0):
    d = json.load(open(path)); s = d['setup']; at = [i for i, m in enumerate(d['log']) if m == move][nth]
    return Match.replay('x' * 16, Setup(s['game'], tuple(s['decks']), s['you'], s['level'], s['seed'], s['options'], s['guest']), d['log'][:at])
if __name__ == '__main__':
    m = upto(sys.argv[1], sys.argv[2]); G = m.rules; seat = m.guest; me = 0 if seat == 'p1' else 1; g = m.game.core; secs = float(sys.argv[3]) if len(sys.argv) > 3 else 8
    print(m.board(seat=seat)['me'] if 'me' in m.board(seat=seat) else '', 'life', g.sides[me].life, 'mana', g.sides[me].mana)
    for seed in (1, 2):
        w = G._dealt(m.game, seat, seed); t = time.time(); found = B.turns(w.core, me, judge(GUIDE), 24, 14, 1600); t1 = time.time() - t; e = Eyes(m.game.core); kept = B.standing(e, found, 8, 12000)
        print('found', len(found), f'{t1:.2f}s standing', len(kept), f'{time.time()-t:.2f}s looked', e.looked)
        for x in found[:8]: print('   F', '; '.join(G.line(G._said(w, x)))[:230])
        for x in kept[:8]: print('   S', '; '.join(G.line(G._said(w, x)))[:230])
    for w in thinking.best(G, m.game, seat, m.setup.decks[m.setup.guest], secs, 1): print(f'{w.mean:.2f} {w.tries} {w.struck}/{w.looked}', '; '.join(G.line(w.line))[:230])
