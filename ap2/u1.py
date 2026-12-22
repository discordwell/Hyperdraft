import sys,os,random; sys.path[:0]=[os.environ.get("TREE","~/wt/printed-mtg-2")]
from tests.table.mtg_table import lay
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
from src.ai.mtg import worth as W
for loy in (7,9,11,13):
    game,me,foe=lay({"board":["Island"]*4+["Plains"]*3+[("Ugin, Eye of the Storms",{"counters":{"loyalty":loy}})],"hand":["Get Lost"],"library":["Ugin, Eye of the Storms","Island","Plains","Get Lost","Seam Rip"]*6},{"board":["Demon Wall"],"library":["Mountain"]*30})
    bot=Bot(me,"hard",random.Random(1)); d=PORT.decision(game)
    did=[]
    for _ in range(12):
        d=PORT.decision(game)
        if d is None or d.seat!=me: break
        a=bot.decide(game,d,PORT); did.append(a.label); PORT.apply(game,a)
        if a.kind=="pass": break
    print(loy,did)
