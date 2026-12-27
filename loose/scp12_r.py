import sys,json,random,itertools; sys.path.insert(0,'~/wt/scp')
from src.table.match import Match; from src.table.game import Setup
from src.ai.scp import bot as B, quick; from src.ai.scp.bot import *; from src.ai.scp.port import move_of
f='~/lab/scp-12/critic/c54d66ea15d24796.json'; j=json.load(open(f)); S=j['setup']
s=Match('p',Setup(S['game'],tuple(S['decks']),S['you'],S['level'],S['seed']))._game.site
reg={0:[],120:[],240:[],400:[]}; k=0; T={**quick.THIEF,'store':1.0}
for x in j['log']:
    if s.over: break
    k+=1
    if k%9==0 and s.to_move()[1]=='main' and len(choices(s))>3:
        seat=s.to_move()[0]; _,vs=think(s.clone(),seat,random.Random(1),replace(HARD,tries=2500),thief=T); val={m:v for v,m in vs}; top=max(val.values())
        for few in reg:
            B.FEWEST=few
            for seed in range(6):
                m,_=think(s.clone(),seat,random.Random(seed),HARD,itertools.count(0,100).__next__,thief=T); reg[few].append(top-val[m])
    s.do(move_of(x))
for few,r in reg.items(): print(few,len(r),'given away on average',round(sum(r)/len(r),3))
