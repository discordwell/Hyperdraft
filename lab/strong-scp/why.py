"""why.py TREE MATCH TURN 'id id id'...   plays each line on many times as the harness does; what became of it"""
import sys, collections, importlib.util, random
lines=[a.split() for a in sys.argv[4:]]
spec = importlib.util.spec_from_file_location('replay', '~/lab/strong-scp/replay.py'); R = importlib.util.module_from_spec(spec); spec.loader.exec_module(R)
from src.table.games import scp as G
from src.ai.scp import quick, bot, value
from src.ai.scp.port import redeal, move_of, HAND
turn=int(sys.argv[3].split(':')[0]); after=int((sys.argv[3]+':0').split(':')[1]); cnt=[0]
def want(s):
    if s.turn>=turn: cnt[0]+=1
    return cnt[0]>after
g=R.upto(want); s0=g.site; me=s0.to_move()[0]
print('turn',s0.turn,'me',me,'money',s0.money,'score',s0.score,'acts',s0.acts,'hands',[len(h) for h in s0.hand])
for p,c in enumerate(s0.cells): print(p, s0.cards[c.card].name if c.card>=0 else '-', c.heat,[(s0.cards[d].name,d in s0.shut) for d in c.doors])
print('crew',[s0.cards[c].name for c in s0.table[1]], 'their hand', [s0.cards[c].name for c in s0.hand[1]])
print('run',s0.run and (s0.run.place,s0.run.at)); print('read',{p:round(v,2) for p,v in (known or {}).items()} if (known:=G.read_by(g,me)) else ''); print([HAND.action(s0,m).id for m in s0.moves()][:60])
known=G.read_by(g,me); 
for name,thief in (('SLY',G.thieves_in(s0,me,known)),('THIEF',quick.THIEF)):
  for line in lines:
    end=collections.Counter(); first=collections.Counter(); tot=0; N=600; r=random.Random(3)
    for i in range(N):
        s=s0.clone(); redeal(s,me,r,known); t0=s.turn
        for a in line:
            m=move_of(a)
            if s.to_move() is None or m not in s.moves(): first['STOP '+a]+=1; break
            s.do(m)
        until=t0+5; log=[]
        while s.over is None and not (s.turn>=until and s.run is None and not s.asks):
            side,kind=s.to_move(); m=quick.pick(s,r,quick.GUARD,thief)
            if s.turn==t0+1 and side!=me and kind=='main': log.append(m[0]+(str(m[1]) if m[0]=='run' else ''))
            s.do(m)
        first[' '.join(log)]+=1
        v = (1. if s.over[0]==0 else 0.) if s.over else value.guards_chance(s,G.JUDGE)
        end[(s.over if s.over else f'open {s.score}')]+=1; tot+=v if me==0 else 1-v
    print(name,line,'%.1f%%'%(100*tot/N)); print('   ends',end.most_common(7)); print('   their turn',first.most_common(6))
