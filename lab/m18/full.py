"""Matches of the table between two Regulars; writes every own first main phase with nine or more on a side:
python full.py from to -> seed, decks, turn, yours, theirs, names"""
import random, sys, time
sys.path.insert(0, '.')
from src.ai.mtg import registry as R, port as P
from src.ai.mtg.stops import step_name
from src.table.games.mtg import MagicTable
T = MagicTable()
decks = sorted(R._decks())
t0 = time.time(); games = 0; crowded = 0
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    d = random.Random(seed).sample(decks, 2)
    m = R.build_match(seed, *d, R.BOTS['regular'](1, d[0]), R.BOTS['regular'](2, d[1])); g = m.game
    P.PORT.start(g); seats = list(g.state.players); n = 0; seen = set(); top = 0
    while (q := P.PORT.decision(g)) is not None and n < 1500 and g.state.turn_number < 60:
        if q.kind in ('main', 'attack', 'block'):
            for me in seats[:1]:
                b = T.board(g, me); y, f = b['you']['creatures'], b['foe']['creatures']; top = max(top, len(y), len(f))
                key = (g.state.turn_number, q.kind, q.seat == me)
                if max(len(y), len(f)) >= 9 and key not in seen:
                    seen.add(key); nm = lambda ids: [('*' if b['cards'][i].get('token') else '') + b['cards'][i]['name'] + ' %s/%s' % (b['cards'][i].get('power'), b['cards'][i].get('toughness')) for i in ids]
                    print('POS', seed, d, 'turn', g.state.turn_number, q.kind, 'me' if q.seat == me else 'foe', 'n', n, len(y), len(f), nm(y), nm(f), flush=True)
        P.PORT.apply(g, m.bots[q.seat].decide(g, q, P.PORT)); n += 1
    games += 1; crowded += top >= 9
    print('MATCH', seed, d, 'turns', g.state.turn_number, 'n', n, 'most', top, round(time.time() - t0), flush=True)
print('END', games, crowded)
