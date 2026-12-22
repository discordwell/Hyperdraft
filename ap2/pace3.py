import sys,os,time,random; TREE=os.environ["TREE"]; sys.path[:0]=[TREE]
from tests.table.mtg_table import lay
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
P=[({"board":["Island"]*5+["Plains"]*3+["Quantum Riddler","Seam Rip"],"hand":["Marang River Regent","Get Lost","Three Steps Ahead","Island"]},{"board":["Demon Wall","Gran-Gran","Hired Claw"]+["Mountain"]*4,"hand":["Shock"]*3}),
({"board":["Mountain"]*5+["Hired Claw","Hexing Squelcher"],"hand":["Nova Hellkite","Shock","Tersa Lightshatter","Mountain"]},{"board":["Llanowar Elves","Badgermole Cub"]+["Forest"]*4,"hand":["Island"]*3}),
({"board":["Island","Mountain"]*3+["Gran-Gran","Stormchaser's Talent"],"hand":["Firebending Lesson","Combustion Technique","Accumulate Wisdom","Steam Vents"],"graveyard":["Firebending Lesson"]*3},{"board":["Sunspine Lynx","Hired Claw"]+["Mountain"]*4,"hand":["Shock"]*3}),
({"board":["Mistrise Village"]+["Island","Plains","Mountain"]*3,"hand":["Jeskai Revelation","Lightning Helix","Consult the Star Charts"]},{"board":["Sentinel of the Nameless City","Llanowar Elves"]+["Forest"]*5,"hand":["Island"]*2})]
t=[]; s=0
for r in range(4):
    for y,f in P:
        g,me,_=lay(y,f); d=PORT.decision(g); b=Bot(me,"hard",random.Random(3)); t0=time.process_time(); b.decide(g,d,PORT); dt=time.process_time()-t0; s+=b.spent
        if r: t.append(dt)
print(TREE[-8:],round(sum(t)/len(t)*1000,1),"ms a decision",s,"tries",flush=True)
