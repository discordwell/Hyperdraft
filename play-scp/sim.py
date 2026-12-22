import sys, random, collections
sys.path.insert(0,'~/wt/play-scp-1')
from src.ai.scp.registry import *
from src.ai.scp.bot import think, LEVELS
G,T,n,lg,lt=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4],sys.argv[5]
rs=[]
for seed in range(n):
    s=build_match(seed,G,T,BOTS['quick'](seed,G),BOTS['quick'](seed,T)).game.site; rng=random.Random(seed); c=collections.Counter()
    while s.over is None:
        me=s.to_move()[0]; mv,_=think(s,me,rng,LEVELS[lg if me==0 else lt],None)
        if mv[0]=='run': c['office' if mv[1]==0 else 'cell']+=1
        elif me==1 and mv[0] in('play',) : c['job']+=0
        s.do(mv)
    rs.append((c['cell'],c['office'],(s.turn+1)//2,s.over[0]))
print(G,T,lg,lt,'| cell break-ins a match',sum(r[0] for r in rs)/n,'office',sum(r[1] for r in rs)/n,'rounds',sum(r[2] for r in rs)/n,'| no cell break-in in',sum(r[0]==0 for r in rs),'of',n,'| thieves won',sum(r[3]==1 for r in rs))
