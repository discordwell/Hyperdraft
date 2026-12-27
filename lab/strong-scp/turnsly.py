"""turnsly.py TREE MATCH TURN   the thieves' turn: the quick thieves of the guest's lines with other settings, and Hard"""
import sys, random, collections, importlib.util
spec = importlib.util.spec_from_file_location('replay', '~/lab/strong-scp/replay.py'); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
from src.ai.scp import quick, bot; from src.ai.scp.bot import Budget; from src.ai.scp.port import redeal; from src.table.games.scp import SLY
turn = int(sys.argv[3]); g = R.upto(lambda s: s.turn >= turn); s0 = g.site; me = 1 - s0.seat
base={k:v for k,v in SLY.items() if k!='save'}
for name, t, n in (('plain',quick.THIEF,400),('sly',base,400),('save.5',{**base,'save':.5},400),('save1.5',{**base,'save':1.5},400),('save-1',{**base,'save':-1.},400),('hard',None,16)):
    out = collections.Counter(); r = random.Random(5); first=collections.Counter()
    for i in range(n):
        s = s0.clone(); redeal(s, me, r); log=[]
        while s.over is None and s.turn == turn:
            side = s.to_move()[0]
            m = quick.pick(s, r, quick.GUARD, t or quick.THIEF) if t or side == me else bot.think(s, side, r, Budget(1500, (2, 2), 99))[0]
            if s.to_move()[1]=='main': log.append(m[0])
            s.do(m)
        out[s.over[0] if s.over else f"{s.score}"] += 1; first[' '.join(log)]+=1
    print(name, {k: round(v / n, 2) for k, v in out.most_common(6)}, first.most_common(3))
