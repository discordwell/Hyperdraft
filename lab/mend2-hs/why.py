import sys, os, random; sys.path.insert(0, os.getcwd())
from src.table.games import hearthstone as H
from src.ai.hearthstone import registry
from src.ai.hearthstone.port import deal, PORT, SEATS
from src.ai.hearthstone.win import Eyes
want = {(2, 'Mirror Maiden', 19, 5), (22, 'Tide Dragon', 8, 10), (27, 'Falling Star', 9, 6)}
for k in (2, 22, 27):
    r = random.Random(1000 + k); a, b = r.choice(registry.CLASSES), r.choice(registry.CLASSES); game = deal(a, b, k)
    for _ in range(400):
        d = PORT.decision(game)
        if d is None: break
        g = game.core; me = g.active
        if g.ask is None and g.phase == 'main' and r.random() < .3:
            sword, (fire, by) = H._threat(g, me), H._fire(g, me)
            if fire:
                name = next(x.card.d.name for x in g.sides[1 - me].hearth if str(x.card.id) == by)
                if (k, name, sword, fire) in want:
                    want.discard((k, name, sword, fire))
                    e = g.clone(); e.sides[me].armor, e.sides[me].life = 0, sword + fire; e.sides[me].hearth = [x._replace(down=False) for x in e.sides[me].hearth]; e.do(H.END); print('after the end: life', e.sides[me].life, 'armor', e.sides[me].armor, 'sword then', H._threat(e, me), 'found with 200k', None if g.over else Eyes(g).theirs is not None)
                    print(H.GAME.tell(H.GAME.board(game, SEATS[me])), '\n')
        acts = PORT.legal(game, d)
        if r.random() < .5 and len(acts) > 1: acts = [x for x in acts if x.kind != 'end'] or acts
        PORT.apply(game, r.choice(acts))
