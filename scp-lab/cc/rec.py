"""rec.py n > rec.txt : random/quick matches of the Python rules, for the C++ to replay"""
import sys,random; sys.path.insert(0,__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC',__import__('os').environ.get('SRC','~/scp-lab/fast')))))))))))))))))))))))
from src.cards.scp.site import *
from src.engine import scp_core as C
from src.ai.scp import quick as Q, value as V
class Half:
    def random(self): return .5
H=Half()
def flat(m):
    out=[]
    for x in m[1:]:
        for y in (x if isinstance(x,tuple) else (x,)): out.append(-2 if y=='stop' else y)
    return m[0]+''.join(f',{x}' for x in out)
def dig(s):
    j=lambda l:'.'.join(map(str,l))
    return ' '.join([str(s.turn),str(s.seat),str(s.acts),j(s.money),j(s.score),str(s.rng),*map(j,s.hand),*map(j,s.deck),*map(j,s.gone),*map(j,s.won),*map(j,s.table),*(f'{c.card}/{c.heat}/{j(c.doors)}/{c.laid}/{c.moved}' for c in s.cells),j(sorted(s.shut)),j(sorted(s.seen)),str(-1 if s.over is None else s.over[0])])
n=int(sys.argv[1])
for i in range(n):
    r=random.Random(i); g=SITES[i%4]; t=CREWS[i//4%4]; s=C.deal((g.boss,list(g.cards)),(t.boss,list(t.cards)),i*7+1,FRONT)
    mode=i%3
    print('M',g.key,t.key,i*7+1)
    while s.over is None:
        ms=s.moves(); q=Q.pick(s,H)
        m=q if mode==0 and r.random()<.7 else Q.pick(s,r) if mode==1 or r.random()<.5 else r.choice(ms)
        print('D',dig(s)); print('L',' '.join(sorted(map(flat,ms)))); print('Q',flat(q)); print('V',' '.join(f'{x:.4f}' for x in V.facts(s))); print('A',flat(m)); s.do(m)
    print('E',dig(s))
