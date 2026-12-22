import sys,os,random; sys.path[:0]=[os.environ.get("TREE","~/wt/printed-mtg-2")]
from tests.table.mtg_table import lay
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
U="Ugin, Eye of the Storms"
def go(t,you,foe):
    game,me,_=lay(you,foe); bot=Bot(me,"hard",random.Random(1)); did=[]
    for _ in range(12):
        d=PORT.decision(game)
        if d is None or d.seat!=me: break
        a=bot.decide(game,d,PORT); did.append(a.label[:60]); PORT.apply(game,a)
        if a.kind=="pass": break
    print(t,did)
L=["Island"]*4+["Plains"]*4
lib=["Get Lost","Island","Seam Rip","Plains","No More Lies"]*5
for loy in (9,11,13):
  u=(U,{"counters":{"loyalty":loy}})
  go(f"{loy} empty hand, no colourless in library",{"board":L+[u],"hand":[],"library":lib},{"board":["Demon Wall"]})
  go(f"{loy} empty hand, 2 Ugins in library",{"board":L+[u],"hand":[],"library":lib+[U,U]},{"board":["Demon Wall"]})
  go(f"{loy} empty hand, 2 Ugins in library, foe empty",{"board":L+[u],"hand":[],"library":lib+[U,U]},{"board":[]})
  go(f"{loy} full hand",{"board":L+[u],"hand":["Get Lost"]*7,"library":lib},{"board":["Demon Wall"]})
  go(f"{loy} Lynx",{"board":L+[u],"hand":["Island"],"library":lib},{"board":["Sunspine Lynx"]})
