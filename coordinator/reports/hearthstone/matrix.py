"""matrix.py GAMES_PER_PAIRING WORKERS [level] [A,B,..]: every pairing (or those with the named decks), shares, the table, and per card:
how often it is played, burned, taken back, and the share of the matches its owner won where it was played / burned."""
import sys; sys.path.insert(0,'$LEAD/reports/hearthstone')
from sim import *
from multiprocessing import Pool
import collections,math
N,W=int(sys.argv[1]),int(sys.argv[2]); LV=FAST if len(sys.argv)<4 or sys.argv[3]=='fast' else B.LEVELS[sys.argv[3]]
ONLY=sys.argv[4].split(',') if len(sys.argv)>4 else None
def one(job):
    a,b,seed=job; ev=collections.Counter(); own=[collections.Counter(),collections.Counter()]
    def watch(g,mv):
        if g.phase!='main': return
        i=g.seat; s=g.sides[i]
        if mv.kind in('play','burn'):
            c=next(c for c in s.hand if c.id==mv.src); own[i][(mv.kind,c.key)]+=1
            if mv.kind=='play' and c.less: ev['played cheaper']+=1
            if mv.kind=='burn':
                d=c.d
                ev['ember']+=d.ember is not None; ev['glow']+=d.glow is not None or d.glow_aura is not None; ev['trap']+=d.is_trap
        if mv.kind=='take': own[i][('take',next(x.card.key for x in s.hearth if x.card.id==mv.src))]+=1
        if mv.kind=='attack' and g.is_hero(mv.target): ev['to the face']+=1
        ev[mv.kind]+=1
    g=play(a,b,seed,[B.Bot(0,LV,random.Random(seed)),B.Bot(1,LV,random.Random(seed+5))],watch=watch)
    ev['melted']=sum(s.melted for s in g.sides); ev['taken']=sum(s.taken for s in g.sides); ev['burned']=sum(s.burned for s in g.sides)
    return a,b,g.winner,g.first,g.turn,g.cause,ev,own
if __name__=='__main__':
    pairs=[(a,b) for i,a in enumerate(CLASSES) for b in CLASSES[i+1:] if not ONLY or a in ONLY or b in ONLY]
    jobs=[(a,b,s+100*i) if s%2 else (b,a,s+100*i) for i,(a,b) in enumerate(pairs) for s in range(N)]
    t=time.time()
    with Pool(W) as p: R=p.map(one,jobs,chunksize=4)
    win=collections.Counter(); n=collections.Counter(); ev=collections.Counter(); card=collections.defaultdict(lambda:[0,0,0]); cause=collections.Counter(); first=0
    for a,b,w,f,turn,c,e,own in R:
        ev.update(e); cause[c]+=1; first+=w==f; n['turns']+=turn
        for i,(x,y) in enumerate(((a,b),(b,a))):
            n[x]+=1; n[x,y]+=1; win[x]+=w==i; win[x,y]+=w==i
            for (k,key),q in own[i].items():
                z=card[(x,key,k)]; z[0]+=1; z[1]+=w==i; z[2]+=q
    print(f"{len(R)} matches, {time.time()-t:.0f}s, first wins {first/len(R):.3f}, turns {n['turns']/len(R):.1f}, {dict(cause)}")
    print('per match:',{k:round(v/len(R),2) for k,v in sorted(ev.items())})
    sh={c:win[c]/max(1,n[c]) for c in CLASSES}
    order=sorted((c for c in CLASSES if n[c]),key=lambda c:-sh[c])
    print('         share  '+' '.join(c[:5].rjust(5) for c in order))
    for a in order: print(f"{a:8} {sh[a]:.3f}  "+' '.join('  -- ' if a==b or not n[a,b] else f"{win[a,b]/n[a,b]:5.2f}" for b in order))
    print('pairs beyond 60-40:',[(a,b,round(win[a,b]/n[a,b],2)) for a in order for b in order if n[a,b] and win[a,b]/n[a,b]>.6])
    for c in order:
        rows=[]
        for key in deck(c).cards:
            if any(r[0]==key for r in rows): continue
            f=lambda k:card.get((c,key,k),[0,0,0]); p,b,t=f('play'),f('burn'),f('take')
            rows.append((key,p[0]/n[c],p[1]/max(1,p[0])-sh[c],b[0]/n[c],b[1]/max(1,b[0])-sh[c],t[2]/n[c]))
        print(c,' '.join(f"{r[0]}:{r[1]:.2f}({100*r[2]:+.0f})b{r[3]:.2f}({100*r[4]:+.0f})t{r[5]:.2f}" for r in sorted(rows,key=lambda r:r[2])))
