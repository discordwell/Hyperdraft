import sys, json, random
from src.table.store import _setup
from src.table.match import Match
from src.ai.clankers import bot as M
from src.engine import clankers_core as C
d=json.load(open('/tmp/hd-table-8977/c16dc2201f104d2d.json')); S=_setup(d); log=d['log']; J=M.JUDGE
print('on', {n:round(J.on[n],1) for n in ('Workshop Sprinkler','Embankment','Bastion Frame','Mortar Lieutenant','Mass-Production Line','Containment Lattice') if n in J.on})
for k in (19,29,41):
    s=Match.replay('x',S,log[:k]).game.state; b=M.Bot('p2',M.HARD,random.Random(5)); w=b._dealt(s)
    f=b._plans(w); n=lambda q:' '.join(s.names[x].name if x in s.names else x for x in q.split())
    print(k,'best',round(f[0][0],1),[n(x) for x in f[0][1]]); g=[(v,m) for v,m in f if any('c80' in x for x in m)]
    for v,m in g[:2]: print('  sprinkler',round(v,1),[n(x) for x in m])
    if not g:
        t=C.clone(w); C.do(t,('set','up')) if False else C.do(t,('set up','c80')); print('  sprinkler then', round(b._finish(t)[0],1), 'look', round(b._look(t),1), 'root look', round(b._look(w),1))
