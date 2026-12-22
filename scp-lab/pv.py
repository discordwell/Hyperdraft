import sys; sys.path.insert(0,'~/wt/scp'); sys.path.insert(0,'~/wt/scp/tests/table')
import test_match as T, random
from src.table.match import Match
def d(a,b,p=''):
    if type(a)!=type(b): print(p,a,b); return
    if isinstance(a,dict):
        for k in set(a)|set(b): d(a.get(k),b.get(k),p+'/'+str(k))
    elif isinstance(a,list) and len(a)==len(b):
        for i,(x,y) in enumerate(zip(a,b)): d(x,y,p+f'[{i}]')
    elif a!=b: print(p,a,b)
bad=0
for seed in range(int(sys.argv[1])):
    m=Match('1'*16,T.setup('scp',seed)); r=random.Random(seed)
    for i in range(150):
        while m.bot_to_move: m.foe_step()
        if m.ended: break
        mv=r.choice([a for a in m.legal() if not a.disabled_reason])
        shown=m.preview(mv.id); step=len(m.steps); s=m.game.copy().site; e=m.act(mv.id); assert e is None,e
        if shown['ok'] and shown['sure'] and m.steps[step].board!=shown['board']:
            bad+=1; print(seed,i,mv.label,mv.id,mv.chance, s.run and (s.run.path,s.run.at,s.run.trapped,s.run.met), s.shut); d(shown['board'],m.steps[step].board)
            if bad>3: raise SystemExit
print('bad',bad)
