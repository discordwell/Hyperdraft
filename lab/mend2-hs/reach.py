"""Is sword + fire really there? The hero's life is set to just that, his traps are taken away, and the sure-win search looks for the kill."""
import sys, os, random, collections; sys.path.insert(0, os.getcwd())
from src.table.games import hearthstone as H
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import deal, PORT, SEATS
from src.ai.hearthstone.win import Search, veiled, Eyes
from src.engine.hearthstone_core import Move
held, not_found, met = 0, [], set()
for k in range(int(sys.argv[1])):
    r = random.Random(1000 + k); a, b = r.choice(registry.CLASSES), r.choice(registry.CLASSES); game = deal(a, b, k)
    for _ in range(400):
        d = PORT.decision(game)
        if d is None: break
        g = game.core; me = g.active
        if g.ask is None and g.phase == 'main' and r.random() < .3:
            sword, (fire, by) = H._threat(g, me), H._fire(g, me)
            if fire:
                w = g.clone(); s = w.sides[me]; s.hearth = [x._replace(down=False) for x in s.hearth]; s.armor, s.life = 0, sword + fire; s.deck = s.deck or g.sides[1 - me].deck[:4]
                w.sides[1 - me].hand = w.sides[1 - me].hand[:7]
                name = next(x.card.d.name for x in g.sides[1 - me].hearth if str(x.card.id) == by)
                if s.life <= 30:
                    if Eyes(w).dies(w, 30000): held += 1
                    else: not_found.append((k, name, sword, fire))
        acts = PORT.legal(game, d)
        if r.random() < .5 and len(acts) > 1: acts = [x for x in acts if x.kind != 'end'] or acts
        PORT.apply(game, r.choice(acts))
print('kill found', held, 'not found', len(not_found)); print(collections.Counter(x[1] for x in not_found).most_common()); print(not_found[:30])
