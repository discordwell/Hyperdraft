import sys, random, collections
sys.argv = [sys.argv[0], *sys.argv[1:]]
import importlib.util
spec = importlib.util.spec_from_file_location('replay', '~/lab/strong-scp/replay.py'); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
from src.ai.scp import bot, quick; from src.ai.scp.bot import Budget; from src.ai.scp.port import redeal
turn = int(sys.argv[3]); g = R.upto(lambda s: s.turn >= turn); s0 = g.site; me = 1 - s0.seat
pooled = quick.pool(s0); print('belief', {p: round(quick.belief(s0, p, quick.THIEF, pooled), 2) for p in s0.laid()})
for name, n in (('quick', 400), ('hard', 24)):
    out = collections.Counter(); first = collections.Counter(); r = random.Random(5)
    for i in range(n):
        s = s0.clone(); redeal(s, me, r); f = True
        while s.over is None and s.turn == turn:
            side = s.to_move()[0]
            m = quick.pick(s, r) if name == 'quick' or side == me else bot.think(s, side, r, Budget(1500, (2, 2), 99))[0]
            if s.to_move()[1] == 'main': first[(m[0], s.cards[m[1]].name if m[0] in ('play','use') else m[1:] )] += 1
            s.do(m)
        out[s.over[0] if s.over else f"{s.score}"] += 1
    print(name, {k: round(v / n, 2) for k, v in out.most_common(8)}); print('   ', {str(k): round(v / n, 2) for k, v in first.most_common(12)})
