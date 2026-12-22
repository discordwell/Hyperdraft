import sys,random; sys.path.insert(0,'~/wt/finance')
from tests.table.test_match import begin, enabled
def diff(a,b,path=''):
    if isinstance(a,dict) and isinstance(b,dict):
        for k in {*a,*b}: diff(a.get(k),b.get(k),f'{path}.{k}')
    elif isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        for i,(x,y) in enumerate(zip(a,b)): diff(x,y,f'{path}[{i}]')
    elif a!=b: print('   ',path,a,'!=',b)
bad=0
for seed in range(12):
    rng=random.Random(seed); m=begin('finance',seed)
    for _ in range(80):
        while m.foe_step(): pass
        if m.ended: break
        mv=rng.choice(enabled(m)); sh=m.preview(mv.id); n=len(m.steps); m.act(mv.id)
        if sh['ok'] and sh['sure'] and m.steps[n].board!=sh['board']:
            print(seed,mv.label); diff(sh['board'],m.steps[n].board); bad+=1
print('bad',bad)
