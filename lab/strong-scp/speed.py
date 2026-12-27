"""speed.py   quick matches a second, play-outs a second, and a digest of what they came to."""
import sys, time, random, hashlib
sys.path.insert(0, sys.argv[1] if len(sys.argv) > 1 else '.')
import src.engine.scp_core as C
from src.ai.scp import registry as R, quick, bot, value
from src.ai.scp.port import redeal
print(C.__file__, quick.__file__)
h = hashlib.sha256(); t = time.time(); n = 0; steps = 0
pos = []
for a, b in R.pairings():
    for seed in range(12):
        m = R.build_match(seed, a, b, lambda s: None, lambda s: None); s = m.game.site; r = random.Random(seed)
        while s.over is None:
            if s.to_move()[1] == 'main' and random.Random(steps).random() < .05: pos.append(s.clone())
            mv = quick.pick(s, r); s.do(mv); steps += 1; h.update(repr(mv).encode())
        h.update(repr((s.over, s.score, s.turn)).encode()); n += 1
dt = time.time() - t
print(f"{n} quick matches {1000*dt/n:.2f} ms each, {steps/n:.0f} moves, {1e6*dt/steps:.1f} us a move; {h.hexdigest()[:12]}")
t = time.time(); k = 0; tot = 0.0
for i, s in enumerate(pos[:400]):
    seat = s.to_move()[0]
    for j in range(4):
        w = s.clone(); redeal(w, seat, random.Random(j)); tot += bot.play_on(w, random.Random(j), w.turn + 3); k += 1
dt = time.time() - t
print(f"{k} play-outs of 3 turns {1000*dt/k:.3f} ms each; {tot:.9f}")
t = time.time()
for s in pos[:3]:
    r = random.Random(1); mv, w = bot.think(s, s.to_move()[0], r, bot.LEVELS['hard']); print(mv, f"{w[0][0]:.6f}", len(w))
print(f"hard think {(time.time()-t)/3:.2f} s each, 4000 tries")
