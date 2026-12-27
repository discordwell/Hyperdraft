# positions of the played matches kept as pickles: those where the number is slow or wrong
import sys, random, pickle, time
from truth import *
seed0, n, want_turn = 400, 435, 8
rnd = random.Random(seed0)
for k in range(seed0, n + 1):
    a, b = rnd.sample(list(registry.CLASSES), 2)
    if k < n:
        # the draws of rnd inside the match depend on it: play it all
        pass
    game = deal(a, b, k); g = game.core
    bots = [Bot(0, "regular", random.Random(k)), Bot(1, "regular", random.Random(k + 1))]
    steps = 0
    while not g.over and steps < 1500:
        steps += 1
        if g.phase == "main" and g.ask is None and rnd.random() < .12:
            if k == n and g.turn == want_turn:
                pickle.dump(game, open(f"/tmp/n15-{k}-{steps}.pkl", "wb")); print("kept", k, steps, side(g, 0)); 
        g.do(bots[g.seat].move(g))
