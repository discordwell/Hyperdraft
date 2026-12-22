import sys; sys.path.insert(0,'~/lab/hs-sure')
import base; from base import *
m = next(m for m in matches('~/lab/hs-sure-out/A.jsonl') if m['seed']==int(sys.argv[1]))
for seat,t,start,did,before,end in turns(m):
    if t==int(sys.argv[2]):
        e=W.Eyes(start); s=W.Search(seat,e.traps,10**6); print('far',s.far(e.world), s.punch)
        sg=s.sight(e.world)
        for mv in did:
            r=s.after(sg,mv); print(named(start,[mv]), mv in W.ways(sg.game), r and [ (s.far(x.game), x.may) for x in r])
            if not r: break
            sg=r[0]
