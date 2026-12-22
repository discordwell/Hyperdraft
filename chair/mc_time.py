import random, statistics, sys, time
sys.path.insert(0, ".")
from src.ai.minecraft import registry
from src.ai.minecraft.bot import Bot
from src.ai.minecraft.port import PORT
for clocked in (False, True):
  for lv in ("hard","regular"):
    out=[]
    for seed in range(3):
        game = registry.build_match("builder","raider",lv,lv,seed)
        game = game[0] if isinstance(game, tuple) else game
        bots={s:Bot(s, lv, random.Random(seed)) for s in ("p1","p2")} if not hasattr(registry,"SEATS") else {}
        from src.ai.minecraft.port import SEATS
        bots={s:Bot(s, lv, random.Random(seed)) for s in SEATS}
        for b in bots.values(): b.clock = time.monotonic if clocked else None
        n=0
        while (d:=PORT.decision(game)) is not None and n<600:
            t=time.monotonic(); a=bots[d.seat].decide(game,d,PORT); out.append(time.monotonic()-t); PORT.apply(game,a); n+=1
    out=[x for x in out if x>0.02]; out.sort()
    print(clocked, lv, len(out), "median %.2f p95 %.2f max %.2f"%(statistics.median(out), out[int(.95*len(out))], out[-1]), flush=True)
