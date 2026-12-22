"""blow.py MATCHES...   at the start of a side's turn: its life above what stands ready against it, and whether it dies in the enemy's next turn"""
import sys, os, json; sys.path.insert(0, os.getcwd())
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.table.games.hearthstone import _threat
Move = C.Move; T = []
for l in [l for f in sys.argv[1:] for l in open(f)]:
    m = json.loads(l); g = C.new_game((decks.deck(m['da']), decks.deck(m['db'])), m['seed']); last = {}; seen = None
    for mv in m['moves']:
        if g.phase == 'main' and g.turn != seen:
            seen = g.turn; s = g.sides[g.active]; last[g.active] = (g.turn, s.life + s.armor - _threat(g, g.active)); T.append([g.turn, last[g.active][1], 0])
        g.blind = False; g.do(Move(*mv))
    if g.over and g.winner is not None:
        me = 1 - g.winner
        if g.active != me and me in last and last[me][0] == g.turn - 1: next(t for t in reversed(T) if t[0] == g.turn - 1)[2] = 1
for a, b in ((-99, 0), (1, 4), (5, 8), (9, 12), (13, 16), (17, 20), (21, 25), (26, 99)):
    v = [t[2] for t in T if a <= t[1] <= b]; print(a, b, len(v), f'{100*sum(v)/max(1,len(v)):.1f}%')
