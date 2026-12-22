"""out.py GENDIR k T: the bot's search for a way out of death, by nodes"""
import sys
src,k,T=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob
m=next(m for f in glob.glob(src+"/?") for l in open(f) if l.startswith("{") and (m:=json.loads(l))["k"]==k); s,i=next((s,i) for t,s,i in m["turns"] if t==T); w=again(m,i); seat=w.seats[s]
b=bot(seat,"hard",1,False); eye=W.Eye.of(w.g,seat)
with counted(Counter(1<<25)),uncollected():
    world=b._world(w.g); print("exposed",win.exposed(world,seat)); print([a.label for a in win._steps(world,eye)])
    for n in (30,60,100,200,400,1000):
        log=[]
        def lacks(g,s):
            r=win.exposed(g,s); log.append(round(r[0],1)); return r
        t=time.perf_counter(); f=win.line(world,eye,n,6,lambda w,c,e:b._selections(w,c,e,14),BB._shape,lambda:False,lacks=lacks,hope=lambda *_:win.FAR); print(n,round(time.perf_counter()-t,2),[(a.label if a.kind!="choose" else [names(w.g,x) if isinstance(x,str) else x for x in P.selection(a.id)]) for _,a in f],log[:40])
        if f: break
if "-s" in sys.argv or True:
    with counted(Counter(1<<25)),uncollected():
        def go(g,words,path=""):
            for part in words:
                st=win._steps(g,eye); a=next((a for a in st if part in a.label),None)
                if a is None: print("   no",part,[x.label for x in st]); return
                r=PORT.apply(g,a); P.let_it_happen(g)
                while g.state.pending_choice is not None:
                    ch=g.state.pending_choice; o=list(win._answers(g,ch,eye,lambda w,c,e:b._selections(w,c,e,14))); print("   choice",ch.choice_type,[[names(g,i) if isinstance(i,str) else i for i in P.selection(x[0].id)] for x in o],"library",len(g.state.zones["library_"+seat].objects)); PORT.apply(g,o[0][0]); P.let_it_happen(g)
                print(part,r.ok,round(win.exposed(g,seat)[0],2),[(x.name,x.state.damage) for x in map(g.state.objects.get,g.state.zones["battlefield"].objects) if x.controller!=seat and is_creature(x,g.state)], "mana",sum(z.most for z in g.mana_system.get_untapped_mana_sources(seat)))
        go(Mold(world).cast(),["Firebending Lesson →","[modes 2]"]); go(Mold(world).cast(),["[modes 1]"]); go(Mold(world).cast(),["[modes 2]","Firebending Lesson →"])
