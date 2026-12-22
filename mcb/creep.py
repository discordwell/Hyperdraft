import sys, os, random, collections
sys.path.insert(0, os.environ["SNAP"]); sys.path.insert(1, "/tmp/mcb")
import src.cards.minecraft.world as W, src.engine.minecraft_core as C
from lab import player
mod, lv = player(sys.argv[1]); n = int(sys.argv[2]); T = collections.Counter(); rng = random.Random(5)
for k in range(n):
    foe = rng.choice(["builder", "miner", "compleated", "horrors"]); w = C.new_world((W.DECKS["raider"], W.DECKS[foe]), k); w.log = None
    while w.over is None and w.turn < 80:
        me, turn = w.me, w.turn
        ready = [(m.id, "inside" if m.lane is None else "lane") for m in w.pieces.values() if m.owner == me and "Creeper" in m.card.name and not m.fresh and not m.tired]
        for a in mod.plan(w, me, lv, rng):
            if a not in C.legal(w): break
            C.apply(w, a)
            if w.over is not None or w.turn != turn: break
        for i, where in ready: T[where, "struck" if i not in w.pieces else "waited"] += 1
print(sys.argv[1], dict(T))
