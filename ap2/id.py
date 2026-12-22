import sys,os,pathlib,random; TREE=os.environ.get("TREE","~/wt/printed-mtg-2"); sys.path[:0]=[TREE]
from src.table import store
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
from src.ai.mtg import worth as W
kept=pathlib.Path("/tmp/ap2/idle")
for i in sorted({p.stem.split(".")[0] for p in kept.glob("**/*.json*")}):
    m=store.load(i,kept)[0]; g=m.game; d=PORT.decision(g); b=m.board(seat=d.seat)
    print("==",i,"turn",g.state.turn_number,d.kind,g.turn_manager.phase.name,"life",b["you"]["life"],b["foe"]["life"],"lib",b["you"].get("library"),b["foe"].get("library"))
    for s in ("you","foe"): print("  ",s,[ (b["cards"][c]["name"],b["cards"][c].get("power"),b["cards"][c].get("loyalty"),"T" if b["cards"][c].get("tapped") else "") for c in b[s]["creatures"]+b[s]["others"]])
    print("   hand",[b["cards"][c]["name"] for c in b["you"]["hand"]])
    bot=Bot(d.seat,"hard",random.Random(3)); bot.tried=[]
    a=bot.decide(g,d,PORT); print("   ->",a.label)
    if bot.tried:
        base=bot._value(bot._world(g),W.Eye.of(g,d.seat)); print("   base",round(base,2),[(round(n.value,2),[s.label[:40] for s in n.way]) for n in sorted(bot.tried,key=lambda n:-n.value)[:4]], [(round(n.value,2)) for n in bot.tried if n.way and "+2" in n.way[0].label][:2])
