"""replay.py TREE MATCH [TURN]   plays the kept match again up to the start of TURN (the site's own count) and tries things there"""
import sys, random, pathlib, collections
sys.path.insert(0, sys.argv[1])
from src.table import store
from src.table.game import table_game
from src.ai.scp import bot, quick, value
from src.ai.scp.port import redeal
match, guest = store.load(sys.argv[2], pathlib.Path('/tmp/hd-table-8272'))
rules = match.rules
print(match.setup, len(match.log)); 
log = [x if isinstance(x, (list, tuple)) else (x,) for x in match.log]
print(log[:3])
def upto(want):
    dealt = rules.deal(match.setup); game = dealt.game
    for x in match.log:
        if want(game.site): return game
        d = rules.hand.decision(game); ident = x[-1] if isinstance(x, (list, tuple)) else getattr(x, 'move', x)
        for port in (rules.hand, rules.port):
            a = next((a for a in port.legal(game, port.decision(game)) if a.id == ident), None)
            if a: break
        assert a, (ident, [a.id for a in rules.hand.legal(game, d)])
        assert rules.port.apply(game, a).ok
    return game
if __name__ == '__main__':
    turn = int(sys.argv[3]); g = upto(lambda s: s.turn >= turn); s = g.site
    print('turn', s.turn, s.to_move(), 'money', s.money, 'score', s.score, 'acts', s.acts)
    print('hand', [s.cards[c].name for c in s.hand[0]], '|', [s.cards[c].name for c in s.hand[1]])
    for p, c in enumerate(s.cells): print(p, s.cards[c.card].name if c.card >= 0 else '-', c.heat, [(s.cards[d].name, d in s.shut) for d in c.doors])
    print('tables', [[s.cards[c].name for c in t] for t in s.table])
