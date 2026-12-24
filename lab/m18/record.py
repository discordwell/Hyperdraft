import json, random, sys
sys.path.insert(0, '.')
from src.ai.mtg import registry as R, port as P
from src.table.games.mtg import MagicTable
T = MagicTable(); seed = int(sys.argv[1]); decks = sorted(R._decks()); d = random.Random(seed).sample(decks, 2)
m = R.build_match(seed, *d, R.BOTS['regular'](1, d[0]), R.BOTS['regular'](2, d[1])); g = m.game
P.PORT.start(g); made = []; seats = list(g.state.players)
while (q := P.PORT.decision(g)) is not None and len(made) < 1500:
    b = T.board(g, seats[0]); print(len(made), 'turn', g.state.turn_number, q.kind, 'me' if q.seat == seats[0] else 'foe', len(b['you']['creatures']), len(b['foe']['creatures']))
    a = m.bots[q.seat].decide(g, q, P.PORT); made.append(a.id); P.PORT.apply(g, a)
json.dump(made, open(f'~/lab/m18/logs/{seed}.json', 'w'))
