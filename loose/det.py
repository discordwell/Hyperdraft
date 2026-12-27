import sys; sys.path.insert(0,'.'); sys.path.insert(0,'tests/ai/mtg')
import importlib, time
m=importlib.import_module('tests.ai.mtg.test_puzzles')
p=[x for x in m.POSITIONS if x['id']=='mtg-keeps-a-good-seven'][0]
t=time.time(); n=bad=0; kinds=set()
while time.time()-t<40:
    a,b=m.build(p),m.build(p); n+=1
    x,y=m.state_digest(a.game)==m.state_digest(b.game), m.seat_view(a)==m.seat_view(b)
    if not(x and y):
        bad+=1; kinds.add((x,y))
        if bad==1:
            import json
            va,vb=m.seat_view(a),m.seat_view(b)
            print('digest same',x,'view same',y)
            def d(u,v,path=''):
                if type(u)!=type(v): print(path,repr(u)[:120],repr(v)[:120]); return
                if isinstance(u,dict):
                    for k in set(u)|set(v): d(u.get(k),v.get(k),f'{path}.{k}')
                elif isinstance(u,(list,tuple)):
                    if len(u)!=len(v): print(path,'len',len(u),len(v))
                    for i,(q,r) in enumerate(zip(u,v)): d(q,r,f'{path}[{i}]')
                elif u!=v: print(path,repr(u)[:120],repr(v)[:120])
            d(va,vb)
print(n,'pairs',bad,'differ',kinds)
