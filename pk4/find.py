import sys
sys.path.insert(0,'.')
from tests.table import lesson_play as L
import io
good=[]
for seed in range(int(sys.argv[1]),int(sys.argv[2])):
    m=L.sit('pokemon','regular',seed)
    legal=m.legal()
    starts=[x for x in legal if x.kind=='pick' and x.placement=='active']
    if not starts: continue
    names=[m.board()['cards'][x.source]['name'] for x in starts]
    if 'Miraidon ex' not in names: continue
    res=[]
    for lv in ('regular','hard','regular','hard'):
        out=[]
        r=L.play('pokemon',lv,seed,lambda *a: out.append(' '.join(map(str,a))))
        ko=any('you: Photon Blaster' in o and 'nock' in o for o in out)
        res.append((r is None,ko,len([o for o in out if o.startswith('      ')]))) 
        if r: break
    if all(x[0] for x in res): print(seed,names,res,flush=True)
