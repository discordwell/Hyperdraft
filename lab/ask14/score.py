"""score.py before|now games…   of the questions in tests/wiki/asked: right on top, right among the first three, wrong on top, nothing"""
import json,sys,pathlib
sys.path.insert(0,'~/lab/ask14')
import run,label
which,*games=sys.argv[1:]; tot=[0]*4; N=0
rows=[]
for g in games:
    asked=json.load(open(f'{run.W}/tests/wiki/asked/{g}.json')); want={}
    for a,qs in asked.items():
        for q in qs: want.setdefault(q,set()).add(a)
    e=run.wiki(which,g); rows.append((g,want,e))
for (g,want,e),f in zip(rows,run.search([(e,list(w)) for _,w,e in rows])):
    n=label.names(e); c=[0]*4; bad=[]
    for (q,w),y in zip(want.items(),f):
        k=0 if y and n.get(y[0]) in w else 1 if any(n.get(z) in w for z in y[1:3]) else 2 if y else 3
        c[k]+=1
        if k: bad.append((q,' ; '.join(w),n[y[0]] if y else 'NOTHING'))
    print(f"{g:12} {len(want)} asked: right on top {c[0]}, among the first three {c[1]}, wrong on top {c[2]}, nothing {c[3]}")
    if which=='now': [print('   ',*b,sep=' | ') for b in bad]
    tot=[a+b for a,b in zip(tot,c)]; N+=len(want)
print('all',N,tot)
