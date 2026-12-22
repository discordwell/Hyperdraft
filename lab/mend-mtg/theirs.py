"""theirs.py: the stranger's match again: wherever Regular could cast something, what it did then and what it does now, by the margin of _in_reach"""
import json,sys,random
sys.path.insert(0,'~/wt/mtg')
from src.table.store import _setup
from src.table.match import Match
import src.ai.mtg.bot as BB
from src.ai.mtg import port as P
from src.engine.queries import get_power,is_creature
rec=json.load(open('~/lab/evening/mtg/rec/m1.json')); s=_setup(rec); log=rec['log']
def power(st,seat): return sum(get_power(o,st)*(2 if BB.has_ability(o,'double_strike',st) else 1) for o in map(st.objects.get,st.zones['battlefield'].objects) if o.controller!=seat and is_creature(o,st))
def reach(m):
    if m=='off': return lambda b,g: False
    return lambda b,g: (p:=power(g.state,b.seat))>0 and p+m>=g.state.players[b.seat].life
for n in range(len(log)):
    m=Match.replay('x'*16,s,log[:n]); g=m.game; me=list(g.state.players)[1-s.you]
    if m.mover!=me: continue
    d=P.PORT.decision(g)
    if d is None or d.seat!=me or d.kind not in('main','respond'): continue
    legal=[a for a in P.PORT.legal(g,d) if a.kind=='cast' and not a.disabled_reason]
    if not legal: continue
    said=[]
    for mg in ('off',0,3,6):
        BB.Bot._in_reach=reach(mg); a=BB.Bot(me,'regular',random.Random(1)).decide(g,d,P.PORT); said.append(f"{mg}: {a.label[:44]}")
    print(n,'turn',g.state.turn_number,d.kind,'life',g.state.players[me].life,'their power',power(g.state,me),'|',' | '.join(said))
