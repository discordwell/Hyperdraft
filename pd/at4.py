import sys
exec(open("/tmp/pd/at2.py").read().split("    a=g.ask; m=")[0])
from src.ai.draft.bot import answers, Mind, LEVELS
a=g.ask; nm=lambda o: None if o is None else g.obj[o].card.name if o in g.obj else o
print(a.prompt, "step", g.step, "life", g.life, "active", g.active, "seat", a.seat, "stack", [(i.card.name,i.label) for i in g.stack], "pending", [(i.card.name,i.label) for i in g.pending])
mind=Mind(g,a.seat,LEVELS["hard"],random.Random(1)); line=mind.plan()
print("LINE", [[nm(x) if not isinstance(x,tuple) else x for x in m] for m in line])
for v,way,_ in sorted(mind.lines,key=lambda e:-e[0])[:14]: print(round(v,3), [[nm(x) if not isinstance(x,tuple) else x for x in m[:3]] for m in way])
if len(sys.argv)>5:
    for v,way,end in sorted(mind.lines,key=lambda e:-e[0]):
        if len(way)==1:
            vw=D.view(end); print(nm(way[0][1]), round(v,2), end.step, end.turn, end.active, end.life, [(end.obj[i].card.name,end.obj[i].ctl,vw[i].p,vw[i].t,end.obj[i].tapped,end.obj[i].plus) for i in vw], [round(mind.answered(end,s),2) for s in (1,2,3,4)])
