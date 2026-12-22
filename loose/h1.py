import sys,io,contextlib,random
sys.path.insert(0,'~/wt/printed-mtg-1')
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
def hard(title,you,foe,n=6,**how):
    print("==",title); game=None
    for seed in (1,2):
        g,me,opp=(lay(you,foe,**how) if 'lay' in globals() else None)
        b=Bot(me,"hard",random.Random(seed)); did=[]
        t=g.state.turn_number
        while (d:=PORT.decision(g)) is not None and g.state.turn_number==t:
            if d.seat!=me:
                a=next(x for x in PORT.legal(g,d) if x.id in("pass",) or x.kind in ("pass","block") and not x.blocks)
            else:
                a=b.decide(g,d,PORT); did.append(a.label)
            PORT.apply(g,a)
        print("  ",did, "life", g.state.players[opp].life)
F=lambda n:["Forest"]*n
hard("Harmonizer warp wins", {"board":F(3)+[("Sazh's Chocobo",{"counters":{"+1/+1":4}})],"hand":["Mightform Harmonizer","Forest"]},{"life":12})
hard("Harmonizer warp big", {"board":F(3)+[("Sazh's Chocobo",{"counters":{"+1/+1":4}})],"hand":["Mightform Harmonizer","Forest"]},{"life":20})
hard("Harvester hand", {"board":["Swamp"]*2,"hand":["Harvester of Misery"]},{"board":["Badgermole Cub"],"life":20})
hard("Harvester hand 5 lands", {"board":["Swamp"]*5,"hand":["Harvester of Misery"]},{"board":["Badgermole Cub"],"life":20})
hard("Avarice tutor 3 lands", {"board":["Swamp"]*3,"hand":["Insatiable Avarice"],"library":["Swamp","Doomsday Excruciator","Harvester of Misery"]*5},{"board":["Badgermole Cub"],"life":20})
