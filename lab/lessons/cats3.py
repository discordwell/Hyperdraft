"""cats3.py <log> [level]   Do the scripts of cats2.log also overfill their bowl at the other level?"""
import sys,os,ast,re
sys.path.insert(0,os.getcwd()); sys.path.insert(0,'~/lab/lessons')
from concurrent.futures import ProcessPoolExecutor
from cats2 import sit, wait
def one(a):
    seed,did,lv=a; m=sit(seed,lv); foe=[]
    for t,k,n,at,_ in did:
        wait(m)
        if m.ended: break
        b=m.board(); mv=[x for x in m.legal() if not x.disabled_reason]
        hit=[x for x in mv if x.kind==k and (x.source and b['cards'][x.source]['name'])==n and x.placement==at]
        if not hit: return seed,f'step {t} {k} {n} {at}: not there (asked {mv[0].kind})',b['foe']['counts']
        m.act(hit[0].id)
    wait(m); b=m.board(); return seed,'SICK' if b['foe']['sick'] else 'well',b['foe']['counts'],(b['you']['score'],b['foe']['score'])
if __name__=='__main__':
    jobs=[]
    for l in open(sys.argv[1]):
        s,_,rest=l.split(' ',2); jobs.append((int(s),ast.literal_eval(rest)[2],sys.argv[2] if len(sys.argv)>2 else 'hard'))
    with ProcessPoolExecutor(3) as p:
        for x in p.map(one,jobs): print(*x,flush=True)
