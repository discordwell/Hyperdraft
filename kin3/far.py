import sys,json,time,collections,random; sys.path.insert(0,'/tmp/kin3'); a=sys.argv[1:]; sys.argv=['x','none']
from lab import *
from src.ai.kindling import win as W
rows=[]; seen=set()
for l in open(a[0]):
    try: x=json.loads(l)
    except Exception: continue
    k=(tuple(x['d']),x['seed'])
    if k in seen: continue
    seen.add(k); at={w['at']:w for w in x['rows']}; i=-1
    for st,m in replay(x):
        i+=1
        if i in at:
            w=at[i]; f=w['found'][-1]; first=next((k for k,z in enumerate(w['found']) if z),None)
            rows.append((W._far(st,st.active),f is not None,w['won'],first,st.copy(),len(f or ())))
print('turns',len(rows),'wins',sum(r[1] for r in rows))
h=collections.Counter(); g=collections.Counter()
for r in rows: (g if r[1] else h)[int(r[0])]+=1
for k in sorted(set(h)|set(g)): print('far',k,'win',g[k],'none',h[k])
none=[r for r in rows if not r[1]]; random.Random(1).shuffle(none)
for n in (2000,6000):
    t=[]
    for r in none[:60]:
        s=time.process_time(); W.winning(r[4],n); t.append(time.process_time()-s)
    t.sort(); print(n,'nodes, no win: cpu s median %.3f p90 %.3f max %.3f'%(t[30],t[54],t[-1]))
