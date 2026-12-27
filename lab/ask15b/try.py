"""try.py game: my own questions out of mine-<game>.txt (or given behind it) and the two on top"""
import sys; from lib import *
g=sys.argv[1]; Q=sys.argv[2:] or [q for q in (L/f'mine-{g}.txt').read_text().splitlines() if q]; e=wiki('now',g); s=said(e)
for i,(q,f) in enumerate(zip(Q,search([(e,Q)])[0]),1):
    print(f"{i} {q}"); 
    for j,z in enumerate(f[:2]): a,b=s.get(z,(z,'')); print(f"   {j+1} {a} -- {b[:230 if j==0 else 70]}")
    if not f: print('   NOTHING')
