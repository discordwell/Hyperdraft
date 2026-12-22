import sys, time, random
sys.path.insert(0, sys.argv[1])
from src.ai.scp import registry as R, quick, bot, value
from src.ai.scp.port import redeal
pos = []; k = 0
for a, b in R.pairings():
    for seed in range(6):
        m = R.build_match(seed, a, b, lambda s: None, lambda s: None); s = m.game.site; r = random.Random(seed)
        while s.over is None:
            k += 1
            if s.to_move()[1] == 'main' and k % 17 == 0: pos.append(s.clone())
            s.do(quick.pick(s, r))
print(len(pos))
def t(name, f, n=20):
    a = time.perf_counter()
    for _ in range(n):
        for s in pos: f(s)
    print(f"{name:12s} {1e6 * (time.perf_counter() - a) / n / len(pos):7.2f} us")
t('clone', lambda s: s.clone()); rr = random.Random(1)
def rd(s): w = s.clone(); redeal(w, s.seat, rr)
t('clone+redeal', rd); t('chance', value.guards_chance); t('facts', value.facts); t('more', value.more); t('pick', lambda s: quick.pick(s, rr)); t('moves', lambda s: s.moves()); t('pool', quick.pool)
t('Random', lambda s: random.Random(12345678)); t('choices', bot.choices)
def pl(s): w = s.clone(); bot.play_on(w, rr, w.turn + 3)
t('clone+play_on', pl, 4)
def ste(s):
    w = s.clone(); u = w.turn + 3; n = 0
    while w.over is None and not (w.turn >= u and w.run is None and not w.asks): w.do(quick.pick(w, rr)); n += 1
    ste.n += n
ste.n = 0; t('steps only', ste, 4); print('moves a play-out', ste.n / 4 / len(pos))
