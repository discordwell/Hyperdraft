"""How long a board takes, with and without the fire's number, over random and bot play; and what the number says."""
import sys, os, time, random; sys.path.insert(0, os.getcwd())
from src.table.games import hearthstone as H
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import deal, PORT, SEATS
from src.ai.hearthstone.bot import Bot
import src.engine.hearthstone_core as core
print('compiled' if core.__file__.endswith('.so') else 'plain', core.__file__[-60:])
G = H.GAME; real = H._fire
fires, whole, bare, shown, n = [], [], [], [], 0
for k in range(int(sys.argv[1])):
    r = random.Random(k); a, b = r.choice(registry.CLASSES), r.choice(registry.CLASSES)
    game = deal(a, b, k); 
    for _ in range(400):
        d = PORT.decision(game)
        if d is None: break
        acts = PORT.legal(game, d)
        if r.random() < .5 and len(acts) > 1: acts = [x for x in acts if x.kind != 'end'] or acts
        me = r.randrange(2)
        t = time.perf_counter(); f, by = real(game.core, me); fires.append(time.perf_counter() - t)
        t = time.perf_counter(); board = G.board(game, SEATS[me]); whole.append(time.perf_counter() - t)
        n += 1
        if f: shown.append((f, board['cards'][by]['name']))
        PORT.apply(game, r.choice(acts))
ms = lambda xs, q: round(sorted(xs)[int(len(xs) * q)] * 1000, 2)
print(n, 'boards; fire ms: median', ms(fires, .5), '95th', ms(fires, .95), '99.9th', ms(fires, .999), 'max', ms(fires, .99999), '| whole board median', ms(whole, .5), '95th', ms(whole, .95), 'max', ms(whole, .99999))
import collections
c = collections.defaultdict(collections.Counter)
for f, name in shown: c[name][f] += 1
print(len(shown), 'with a number'); [print(' ', k, dict(v.most_common(6))) for k, v in sorted(c.items(), key=lambda kv: -sum(kv[1].values()))]
