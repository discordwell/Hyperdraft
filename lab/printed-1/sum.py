import json,sys,glob
from collections import defaultdict
rows=[json.loads(l) for f in sys.argv[1:] for l in open(f) if l.startswith("{")]
c,d,a,t=defaultdict(int),defaultdict(int),{},{}
for r in rows:
    for k,v in r["could"].items(): c[k]+=v
    for k,v in r["did"].items(): d[k]+=v
    for k,(n,y,w) in r["asked"].items():
        q=a.setdefault(k,[0,0,defaultdict(int)]); q[0]+=n;q[1]+=y
        for x,z in w.items(): q[2][x]+=z
    for k,(n,y) in r["trig"].items():
        q=t.setdefault(k,[0,0]); q[0]+=n;q[1]+=y
print(len(rows),"matches; bad",[r["bad"] for r in rows if r["bad"]],"worst",max(r["worst"] for r in rows))
print("== moves could/did")
for k in sorted(c): print(f"{c[k]:6} {d.get(k,0):5}  {k}")
print("== asked n/any")
for k in sorted(a): print(f"{a[k][0]:6} {a[k][1]:5}  {k}  {dict(a[k][2]) or ''}")
print("== triggers n/with events")
for k in sorted(t): print(f"{t[k][0]:6} {t[k][1]:5}  {k}")
