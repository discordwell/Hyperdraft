import sys,os,random; sys.path[:0]=["~/wt/printed-mtg-2"]
from tests.table.mtg_table import lay
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
def go(t,you,foe):
    game,me,_=lay(you,foe); bot=Bot(me,"hard",random.Random(1)); did=[]
    for _ in range(12):
        d=PORT.decision(game)
        if d is None: break
        if d.seat!=me: PORT.apply(game,next(a for a in PORT.legal(game,d) if a.id=="pass")); continue
        a=bot.decide(game,d,PORT); did.append(a.label[:60]); PORT.apply(game,a)
        if a.kind=="pass" and d.kind=="main": break
    print(t,did)
L=["Mistrise Village"]+["Island"]*7
blue={"board":["Island"]*3,"hand":["No More Lies"],"library":["No More Lies"]*20}
go("spare mana",{"board":L,"hand":["Marang River Regent"]},blue)
go("no spare",{"board":["Mistrise Village"]+["Island"]*5,"hand":["Marang River Regent"]},blue)
go("foe tapped out",{"board":L,"hand":["Marang River Regent"]},{**blue,"board":[]})
go("foe red",{"board":L,"hand":["Marang River Regent"]},{"board":["Mountain"]*3,"hand":["Shock"],"library":["Shock"]*20})
go("two spells",{"board":L,"hand":["Marang River Regent","Spell Snare"]},blue)
go("two creatures",{"board":["Mistrise Village"]+["Island"]*7+["Mountain"]*2,"hand":["Marang River Regent","Hired Claw","Gran-Gran"]},blue)
