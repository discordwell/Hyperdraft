"""show.py which game [n]  each open question, what is wanted, and the first n found with what they say"""
import sys; sys.path.insert(0,'~/lab/ask15a'); import lib
w,g=sys.argv[1:3]; n=int(sys.argv[3]) if len(sys.argv)>3 else 3; only=sys.argv[4].split(',') if len(sys.argv)>4 else None
e=lib.wiki(w,g); s=lib.said(e); q=lib.qs(g)
for (id,x,want),f in zip(q,lib.search([(e,[x[1] for x in q])])[0]):
    if only and id not in only: continue
    print(f"## {id} {x}\n   WANT {want[:200]}")
    for i,z in enumerate(f[:n]): a,b=s.get(z,(z,'')); print(f"   {i+1} {a} -- {b[:260 if i==0 else 90]}")
    if not f: print('   NOTHING')
