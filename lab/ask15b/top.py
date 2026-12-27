"""top.py which game [n]: every open question, what is wanted, and what stands on the first n places with its text"""
import sys; from lib import *
w,g=sys.argv[1:3]; n=int(sys.argv[3]) if len(sys.argv)>3 else 3; e=wiki(w,g); s=said(e); Q=qs(g)
for i,((k,x),f) in enumerate(zip(Q,search([(e,[x['q'] for _,x in Q])])[0]),1):
    print(f"\n#{i}{k} {x['q']}\n   WANT[{x['sure'][:5]}]: {x['want']}")
    for j,z in enumerate(f[:n]): 
        q,a=s.get(z,(z,'')); print(f"   {j+1} {q} -- {a[:300 if j==0 else 110]}")
    if not f: print('   NOTHING')
